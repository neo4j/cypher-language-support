import type { ParserRuleContext, ParseTree } from 'antlr4ng';
import { Token } from 'antlr4ng';
import type { DbSchema, Registry } from './dbSchema.js';
import type {
  FunctionNameContext,
  ProcedureNameContext,
  StatementsOrCommandsContext,
  SymbolicNameStringContext,
} from './generated-parser/CypherCmdParser.js';
import {
  CypherCmdParser as CypherParser,
  NodePatternContext,
  RelationshipPatternContext,
} from './generated-parser/CypherCmdParser.js';

import type { CypherVersion } from './types.js';
import type {
  ParsingResult,
  ParsedStatement,
} from './cypherLanguageService/parserWrapper/parserWrapper.js';

export function findStopNode(root: StatementsOrCommandsContext) {
  let children = root.children;
  let current: ParserRuleContext = root;

  while (children && children.length > 0) {
    let index = children.length - 1;
    let child = children[index]!;

    while (
      index > 0 &&
      (child === root.EOF() ||
        child.getText() === '' ||
        child.getText().startsWith('<missing'))
    ) {
      index--;
      child = children[index]!;
    }
    current = child as ParserRuleContext;
    children = current.children;
  }

  return current;
}

/** Find the first parent recursively in the tree matching the condition */
export function findParent(
  leaf: ParseTree | null | undefined,
  condition: (node: ParseTree) => boolean,
): ParseTree | null {
  let current: ParseTree | null = leaf ?? null;

  while (current && !condition(current)) {
    current = current.parent;
  }

  return current;
}

export function isDefined(x: unknown) {
  return x !== null && x !== undefined;
}

export function contextContainsRange(
  ctx: ParserRuleContext,
  start: number,
  stop: number = start,
): boolean {
  return (
    isDefined(ctx.start) &&
    isDefined(ctx.stop) &&
    ctx.start.start <= start &&
    stop <= ctx.stop.stop
  );
}

export function contextContainsToken(
  ctx: ParserRuleContext,
  token: Token,
): boolean {
  return contextContainsRange(ctx, token.start, token.stop);
}

export function inNodeLabel(stopNode: ParserRuleContext) {
  const nodePattern = findParent(
    stopNode,
    (p) =>
      p instanceof NodePatternContext ||
      p instanceof RelationshipPatternContext,
  );

  return nodePattern instanceof NodePatternContext;
}

export function inRelationshipType(stopNode: ParserRuleContext) {
  const relPattern = findParent(
    stopNode,
    (p) =>
      p instanceof NodePatternContext ||
      p instanceof RelationshipPatternContext,
  );

  return relPattern instanceof RelationshipPatternContext;
}

/**
 * Looks up a name from the query in one of the schema's registries. Indexing
 * the registry directly would also find what every object inherits, so
 * `$constructor` or `toString()` would look declared.
 */
export function getRegistryEntry<T>(
  registry: Registry<T> | undefined,
  name: string,
): T | undefined {
  return registry !== undefined && Object.hasOwn(registry, name)
    ? registry[name]
    : undefined;
}

export function findCaret(
  parsingResult: ParsingResult,
  caretPosition: number,
): { statement: ParsedStatement; token: Token } | undefined {
  let result: { statement: ParsedStatement; token: Token } | undefined;

  for (const statement of parsingResult.statementsParsing) {
    for (const token of statement.tokens) {
      if (token.start > caretPosition) {
        return result;
      }

      if (token.channel === Token.DEFAULT_CHANNEL) {
        result = { statement, token };
      }
    }
  }

  return result;
}

/**
 * Whether the caret is inside a comment. A single-line comment still contains
 * the caret right after its last character, since typing there extends it,
 * while a multi-line comment ends at its closing star-slash.
 */
export function isCaretInComment(
  parsingResult: ParsingResult,
  caretPosition: number,
): boolean {
  for (const statement of parsingResult.statementsParsing) {
    for (const token of statement.tokens) {
      if (token.start >= caretPosition) {
        return false;
      }

      if (
        (token.type === CypherParser.SINGLE_LINE_COMMENT &&
          caretPosition <= token.stop + 1) ||
        (token.type === CypherParser.MULTI_LINE_COMMENT &&
          caretPosition <= token.stop)
      ) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Finds the closest token before the given index that the parser sees,
 * skipping tokens on the hidden channel (whitespace and comments).
 */
export function findPreviousQueryToken(
  tokens: Token[],
  index: number,
): Token | undefined {
  for (let i = index - 1; i >= 0; i--) {
    const token = tokens[i];

    if (token?.channel === Token.DEFAULT_CHANNEL) {
      return token;
    }
  }

  return undefined;
}

export function isCommentOpener(
  thisToken: Token,
  nextToken: Token | undefined,
): boolean {
  return thisToken.text === '/' && nextToken?.text === '*';
}

export function resolveCypherVersion(
  parsedVersion: CypherVersion | undefined,
  dbSchema: DbSchema,
) {
  const cypherVersion: CypherVersion =
    parsedVersion ?? dbSchema.defaultLanguage ?? 'CYPHER 5';

  return cypherVersion;
}

export function getDirection(
  rel: RelationshipPatternContext,
): 'right' | 'left' | 'undirected' {
  // An unfinished relationship (no closing `]`) has an ambiguous direction, so
  // it is treated as undirected.
  const complete = Boolean(rel.RBRACKET());
  const hasLeft = Boolean(rel.leftArrow());
  const hasRight = Boolean(rel.rightArrow());
  if (complete && hasRight && !hasLeft) {
    return 'right';
  }
  if (complete && hasLeft && !hasRight) {
    return 'left';
  }
  return 'undirected';
}

export const rulesDefiningVariables = [
  CypherParser.RULE_returnItem,
  CypherParser.RULE_unwindClause,
  CypherParser.RULE_subqueryInTransactionsReportParameters,
  CypherParser.RULE_procedureResultItem,
  CypherParser.RULE_foreachClause,
  CypherParser.RULE_loadCSVClause,
  CypherParser.RULE_reduceExpression,
  CypherParser.RULE_listItemsPredicate,
  CypherParser.RULE_listComprehension,
  CypherParser.RULE_letItem,
];

export const rulesDefiningOrUsingVariables = [
  ...rulesDefiningVariables,
  CypherParser.RULE_pattern,
  CypherParser.RULE_nodePattern,
  CypherParser.RULE_relationshipPattern,
];

export function getMethodName(
  ctx: ProcedureNameContext | FunctionNameContext,
): string {
  const namespaces = ctx.namespace().symbolicNameString();
  const methodName = ctx.symbolicNameString();

  const normalizedName = [...namespaces, methodName]
    .map((symbolicName) => {
      return getNamespaceString(symbolicName);
    })
    .join('.');

  return normalizedName;
}

function getNamespaceString(ctx: SymbolicNameStringContext): string {
  const text = ctx.getText();
  const isEscaped = Boolean(ctx.escapedSymbolicNameString());
  const hasDot = text.includes('.');

  if (isEscaped && !hasDot) {
    return text.slice(1, -1);
  }

  return text;
}
