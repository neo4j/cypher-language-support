import {
  CompletionItemKind,
  CompletionItemTag,
} from 'vscode-languageserver-types';
import type { CypherParameter, DbSchema } from '../dbSchema.js';
import { CypherCmdLexer as CypherLexer } from '../generated-parser/CypherCmdLexer.js';
import {
  CypherCmdParser as CypherParser,
  CallClauseContext,
  Expression2Context,
  NodePatternContext,
  PatternElementContext,
  RelationshipPatternContext,
  ShowConstraintsEndContext,
  YieldClauseContext,
} from '../generated-parser/CypherCmdParser.js';
import {
  findParent,
  findPreviousQueryToken,
  getMethodName,
  resolveCypherVersion,
  rulesDefiningVariables,
} from '../helpers.js';
import {
  CypherTokenType,
  lexerKeywords,
  lexerSymbols,
  tokenNames,
} from '../lexerSymbols.js';

import type { ICandidateRule, CandidatesCollection } from 'antlr4-c3';
import { CodeCompletionCore } from 'antlr4-c3';
import type { Token } from 'antlr4ng';
import type {
  CompletionItem,
  CypherVersion,
  Neo4jFunction,
  Neo4jProcedure,
  SymbolTable,
  SymbolsInfo,
} from '../types.js';
import { cypherVersionNumbers } from '../types.js';
import {
  completeRelationshipType,
  allLabelCompletions,
  completeNodeLabel,
  getPathCompletions,
  getShortPathCompletions,
  allReltypeCompletions,
} from './schemaBasedCompletions.js';
import { backtickIfNeeded, uniq } from './autocompletionHelpers.js';
import type { ParsedStatement } from '../cypherLanguageService/parserWrapper/parserWrapper.js';

const versionCompletions = () =>
  cypherVersionNumbers.map((v) => {
    const result: CompletionItem = {
      label: v,
      kind: CompletionItemKind.EnumMember,
    };
    return result;
  });

const cypherVersionCompletions = () =>
  cypherVersionNumbers.map((v) => {
    const result: CompletionItem = {
      label: 'CYPHER ' + v,
      kind: CompletionItemKind.Keyword,
    };
    return result;
  });

const procedureReturnCompletions = (
  procedureName: string,
  dbSchema: DbSchema,
  cypherVersion: CypherVersion,
): CompletionItem[] => {
  return (
    dbSchema.procedures?.[cypherVersion]?.[
      procedureName
    ]?.returnDescription?.map((x) => {
      return { label: x.name, kind: CompletionItemKind.Variable };
    }) ?? []
  );
};

const functionNameCompletions = (
  candidateRule: ICandidateRule,
  tokens: Token[],
  dbSchema: DbSchema,
  cypherVersion: CypherVersion,
): CompletionItem[] =>
  namespacedCompletion(
    candidateRule,
    tokens,
    dbSchema.functions?.[cypherVersion] ?? {},
    'function',
  );

const procedureNameCompletions = (
  candidateRule: ICandidateRule,
  tokens: Token[],
  dbSchema: DbSchema,
  cypherVersion: CypherVersion,
): CompletionItem[] =>
  namespacedCompletion(
    candidateRule,
    tokens,
    dbSchema.procedures?.[cypherVersion] ?? {},
    'procedure',
  );

function isDeprecated(arg: Neo4jFunction | Neo4jProcedure | undefined) {
  if (!arg) return false;
  if ('option' in arg) {
    return arg.option.deprecated;
  } else if ('isDeprecated' in arg) {
    return arg.isDeprecated;
  } else {
    return false;
  }
}

function getMethodCompletionItem(
  label: string,
  fullName: string,
  signatures: Record<string, Neo4jFunction | Neo4jProcedure>,
  type: 'procedure' | 'function',
  kind: CompletionItemKind,
): CompletionItem {
  const maybeSignature = signatures[fullName];
  const typeDetail = type === 'procedure' ? '(procedure)' : '(function)';
  const deprecated = isDeprecated(maybeSignature);
  const maybeTags: { tags?: CompletionItemTag[] } = deprecated
    ? { tags: [CompletionItemTag.Deprecated] }
    : {};
  const maybeMethodSignature = maybeSignature
    ? { signature: maybeSignature.signature }
    : {};

  return {
    ...maybeTags,
    ...maybeMethodSignature,
    label,
    kind,
    detail: typeDetail,
    documentation: maybeSignature?.description ?? '',
  };
}

const namespacedCompletion = (
  candidateRule: ICandidateRule,
  tokens: Token[],
  signatures: Record<string, Neo4jFunction> | Record<string, Neo4jProcedure>,
  type: 'procedure' | 'function',
): CompletionItem[] => {
  const fullNames = Object.keys(signatures);
  const namespacePrefix = calculateNamespacePrefix(candidateRule, tokens);
  if (namespacePrefix === null) {
    return [];
  }

  const kind =
    type === 'procedure'
      ? CompletionItemKind.Method
      : CompletionItemKind.Function;

  if (namespacePrefix === '') {
    // If we don't have any prefix show full functions and top level namespaces
    const topLevelPrefixes = fullNames
      .filter((fn) => fn.includes('.'))
      .map((fnName) => fnName.split('.')[0] ?? fnName);

    return uniq(topLevelPrefixes)
      .map((label): CompletionItem => ({ label, kind, detail: `(namespace)` }))
      .concat(
        fullNames.map((label) => {
          const result = getMethodCompletionItem(
            label,
            label,
            signatures,
            type,
            kind,
          );

          return result;
        }),
      );
  } else {
    // if we have a namespace prefix, complete on the namespace level:
    // apoc. => show `util` | `load` | `date` etc.

    const funcOptions = new Set<{ completion: string; fullName: string }>();
    const namespaceOptions = new Set<string>();

    for (const name of fullNames) {
      if (name.startsWith(namespacePrefix)) {
        // given prefix `apoc.` turn `apoc.util.sleep` => `util`
        const splitByDot = name.slice(namespacePrefix.length).split('.');
        const option = splitByDot[0] ?? '';
        const isFunctionName = splitByDot.length === 1;

        // handle prefix `time.truncate.` turning `time.truncate` => ``
        if (option !== '') {
          if (isFunctionName) {
            funcOptions.add({ completion: option, fullName: name });
          } else {
            namespaceOptions.add(option);
          }
        }
      }
    }

    // test handle namespace with same name as function
    const functionNameCompletions: CompletionItem[] = Array.from(
      funcOptions,
    ).map(({ completion: label, fullName }) =>
      getMethodCompletionItem(label, fullName, signatures, type, kind),
    );

    const namespaceCompletions: CompletionItem[] = Array.from(
      namespaceOptions,
    ).map((label) => ({
      label,
      kind,
      detail: '(namespace)',
    }));

    return functionNameCompletions.concat(namespaceCompletions);
  }
};

function getTokenCompletions(
  candidates: CandidatesCollection,
  ignoredTokens: Set<number>,
): CompletionItem[] {
  const tokenEntries = candidates.tokens.entries();

  const completions = Array.from(tokenEntries).flatMap((value) => {
    const [tokenNumber, followUpIndexes] = value;

    if (!ignoredTokens.has(tokenNumber)) {
      const isConsoleCommand =
        lexerSymbols[tokenNumber] === CypherTokenType.consoleCommand;

      const kind = isConsoleCommand
        ? CompletionItemKind.Event
        : CompletionItemKind.Keyword;

      const firstToken = isConsoleCommand
        ? tokenNames[tokenNumber]?.toLowerCase()
        : tokenNames[tokenNumber];

      const firstIgnoredToken = followUpIndexes.findIndex((t) =>
        ignoredTokens.has(t),
      );

      const followUpTokens = followUpIndexes.slice(
        0,
        firstIgnoredToken >= 0 ? firstIgnoredToken : followUpIndexes.length,
      );

      const followUpString = followUpTokens.map((i) => tokenNames[i]).join(' ');

      if (firstToken === undefined) {
        return [];
      } else if (followUpString === '') {
        return [{ label: firstToken, kind }];
      } else {
        const followUp =
          firstToken +
          ' ' +
          (isConsoleCommand ? followUpString.toLowerCase() : followUpString);

        return [{ label: followUp, kind }];
      }
    } else {
      return [];
    }
  });

  return completions;
}

const parameterCompletions = (
  dbInfo: DbSchema,
  previousToken: Token | undefined,
  tokens: Token[],
  expectedType: ExpectedParameterType,
): CompletionItem[] =>
  Object.entries(dbInfo.parameters ?? {})
    .filter(([, param]) => isExpectedParameterType(expectedType, param))
    .map(([paramName]) => {
      const backtickedName = backtickIfNeeded(paramName, 'param');
      let maybeInsertText = backtickedName
        ? { insertText: `$${backtickedName}` }
        : {};
      // If there is a preceding token and it's not empty, compute the suffix
      if (previousToken && tokens && previousToken.type !== CypherLexer.SPACE) {
        const param = maybeInsertText.insertText ?? `$${paramName}`;
        const hasDollar =
          previousToken.type === CypherLexer.DOLLAR ||
          tokens.at(previousToken.tokenIndex - 1)?.type === CypherLexer.DOLLAR;
        // If the $ symbol is already there, we need to have the insert
        // text without the starting $ in VSCode, otherwise when we have
        // 'RETURN $' and we get offered $param we would complete
        // RETURN $$param, which is not what we want
        maybeInsertText = hasDollar
          ? { insertText: param.slice(1) }
          : maybeInsertText;
      }

      return {
        label: `$${paramName}`,
        kind: CompletionItemKind.Variable,
        ...maybeInsertText,
      };
    });

const propertyKeyCompletions = (dbInfo: DbSchema): CompletionItem[] =>
  dbInfo.propertyKeys?.map((propertyKey) => {
    const backtickedName = backtickIfNeeded(propertyKey, 'propertyKey');
    const maybeInsertText = backtickedName
      ? { insertText: backtickedName }
      : {};

    const result: CompletionItem = {
      label: propertyKey,
      kind: CompletionItemKind.Property,
      ...maybeInsertText,
    };
    return result;
  }) ?? [];

enum ExpectedParameterType {
  String = 'STRING',
  Map = 'MAP',
  Integer = 'INTEGER',
  Vector = 'VECTOR',
  Any = 'ANY',
}

/**
 * Whether the parameter starting at the given token is one of the vectors
 * compared in vector_distance(v1, v2, metric) or normed in vector_norm(v, metric).
 * Done on tokens because the completion core may reach the parameter through
 * functionInvocation instead, since vector_distance is also a valid function name.
 */
function isVectorFunctionArgument(tokens: Token[], startTokenIndex: number) {
  const previous = findPreviousQueryToken(tokens, startTokenIndex);
  if (previous?.type === CypherLexer.LPAREN) {
    const functionName = findPreviousQueryToken(tokens, previous.tokenIndex);
    return (
      functionName?.type === CypherLexer.VECTOR_DISTANCE ||
      functionName?.type === CypherLexer.VECTOR_NORM
    );
  }

  if (previous?.type !== CypherLexer.COMMA) {
    return false;
  }

  // Find the opening bracket enclosing the comma, to check that it's
  // the argument list of vector_distance and this is its second argument
  const closing = [
    CypherLexer.RPAREN,
    CypherLexer.RBRACKET,
    CypherLexer.RCURLY,
  ];
  const opening = [
    CypherLexer.LPAREN,
    CypherLexer.LBRACKET,
    CypherLexer.LCURLY,
  ];
  let depth = 0;
  let commas = 0;
  for (let i = previous.tokenIndex - 1; i >= 0; i--) {
    const type = tokens[i]?.type ?? CypherLexer.EOF;
    if (closing.includes(type)) {
      depth++;
    } else if (opening.includes(type)) {
      if (depth === 0) {
        const functionName = findPreviousQueryToken(tokens, i);
        return (
          type === CypherLexer.LPAREN &&
          commas === 0 &&
          functionName?.type === CypherLexer.VECTOR_DISTANCE
        );
      }
      depth--;
    } else if (type === CypherLexer.COMMA && depth === 0) {
      commas++;
    }
  }

  return false;
}

const inferExpectedParameterTypeFromContext = (
  context: ICandidateRule,
  tokens: Token[],
) => {
  const parentRule = context.ruleList.at(-1);

  if (
    parentRule !== undefined &&
    [
      CypherParser.RULE_stringOrParameterExpression,
      CypherParser.RULE_stringOrParameter,
      CypherParser.RULE_commandNameExpression,
      CypherParser.RULE_symbolicNameOrStringParameterList,
      CypherParser.RULE_symbolicAliasNameOrParameter,
      CypherParser.RULE_passwordExpression,
      CypherParser.RULE_createUser,
      CypherParser.RULE_dropUser,
      CypherParser.RULE_alterUser,
      CypherParser.RULE_renameUser,
      CypherParser.RULE_createRole,
      CypherParser.RULE_dropRole,
      CypherParser.RULE_userNames,
      CypherParser.RULE_roleNames,
      CypherParser.RULE_renameRole,
    ].includes(parentRule)
  ) {
    return ExpectedParameterType.String;
  } else if (
    parentRule !== undefined &&
    [CypherParser.RULE_properties, CypherParser.RULE_mapOrParameter].includes(
      parentRule,
    )
  ) {
    return ExpectedParameterType.Map;
  } else if (
    parentRule !== undefined &&
    [
      CypherParser.RULE_uIntOrIntParameter,
      CypherParser.RULE_nonNegativeIntegerSpecification,
    ].includes(parentRule)
  ) {
    return ExpectedParameterType.Integer;
  }

  if (isVectorFunctionArgument(tokens, context.startTokenIndex)) {
    return ExpectedParameterType.Vector;
  }

  return ExpectedParameterType.Any;
};

const expectedTypeNames: Record<
  Exclude<ExpectedParameterType, ExpectedParameterType.Any>,
  string
> = {
  [ExpectedParameterType.String]: 'String',
  [ExpectedParameterType.Map]: 'Map',
  [ExpectedParameterType.Integer]: 'Integer',
  [ExpectedParameterType.Vector]: 'Vector',
};

// Parameters without a type could be of the expected type, so they're kept
const isExpectedParameterType = (
  expectedType: ExpectedParameterType,
  { type }: CypherParameter,
) =>
  expectedType === ExpectedParameterType.Any ||
  type === undefined ||
  type === expectedTypeNames[expectedType] ||
  (expectedTypeNames[expectedType] === 'Vector' && type.startsWith('Vector'));

function couldBeNodeOrRel(
  variablePosition: number,
  variableName: string,
  symbolTables: SymbolTable[],
  collectedVariables: string[],
) {
  // If we can find the symbol referenced in that exact position
  // in our symbol table, return whether its type is a Node or a Relationship
  for (const symbolTable of symbolTables) {
    const foundVariable = symbolTable.find(
      ({ variable, references }) =>
        variable === variableName && references.includes(variablePosition),
    );

    if (foundVariable) {
      return (
        foundVariable.types.includes('Node') ||
        foundVariable.types.includes('Relationship')
      );
    }
  }

  // Assume we don't have an up to date symbol table
  return collectedVariables.includes(variableName);
}

function calculateNamespacePrefix(
  candidateRule: ICandidateRule,
  tokens: Token[],
): string | null {
  const ruleTokens = tokens.slice(candidateRule.startTokenIndex);
  const lastNonEOFToken = ruleTokens.at(-2);

  const nonSpaceTokens = ruleTokens.filter(
    (token) =>
      token.type !== CypherLexer.SPACE && token.type !== CypherLexer.EOF,
  );

  const lastNonSpaceIsDot = nonSpaceTokens.at(-1)?.type === CypherLexer.DOT;

  // `gds version` is invalid but `gds .version` and `gds. version` are valid
  // so if the last token is a space and the last non-space token
  // is anything but a dot return empty completions to avoid
  // creating invalid suggestions (db ping)
  if (lastNonEOFToken?.type === CypherLexer.SPACE && !lastNonSpaceIsDot) {
    return null;
  }

  // calculate the current namespace prefix
  // only keep finished namespaces both second level `gds.ver` => `gds.`
  // and first level make `gds` => ''
  if (!lastNonSpaceIsDot) {
    nonSpaceTokens.pop();
  }

  const namespacePrefix = nonSpaceTokens.map((token) => token.text).join('');
  return namespacePrefix;
}

export function completionCoreCompletion(
  parsingResult: ParsedStatement,
  dbSchema: DbSchema,
  caretToken: Token,
  symbolsInfo: SymbolsInfo | undefined,
  manualTrigger = false,
  consoleCommandsEnabled = true,
): CompletionItem[] {
  const cypherVersion = resolveCypherVersion(
    parsingResult.cypherVersion,
    dbSchema,
  );
  const parser = parsingResult.parser;
  const tokens = parsingResult.tokens;

  const codeCompletion = new CodeCompletionCore(parser);

  let caretIndex = caretToken.tokenIndex;
  // Move the caret index to the end of the query
  const eofIndex = tokens.length > 0 ? tokens.length - 1 : 0;

  const eof = tokens[eofIndex]!;

  // When we have EOF with a different text in the token, it means the parser has failed to parse it.
  // We give empty completions in that case because the query is severely broken at the
  // point of completion (e.g. an unclosed string)
  if (eof.type === CypherLexer.EOF && eof.text !== '<EOF>') {
    return [];
  }

  // If the previous token is an identifier, we don't count it as "finished" so we move the caret back one token
  // The identifier is finished when the last token is a SPACE or dot etc. etc.
  // this allows us to give completions that replace the current text => for example `RET` <- it's parsed as an identifier
  // See antlr4-c3's caret-position documentation for why this adjustment is needed:
  // https://github.com/mike-lischke/antlr4-c3/blob/067385d50b8870d5fb139b0af38b7fa53dc1816b/readme.md#selecting-the-right-caret-position
  // When an identifier overlaps with a keyword, it's no longer treats as an identifier (although it's a valid identifier)
  // So we need to move the caret back for keywords as well
  const previousToken = tokens[caretIndex - 1];
  if (
    previousToken?.type === CypherLexer.IDENTIFIER ||
    (previousToken !== undefined && lexerKeywords.includes(previousToken.type))
  ) {
    caretIndex--;
  }

  //Rules that should be returned as candidates instead of their constituent tokens
  codeCompletion.preferredRules = new Set<number>([
    CypherParser.RULE_functionName,
    CypherParser.RULE_procedureName,
    CypherParser.RULE_labelExpression1,
    CypherParser.RULE_symbolicAliasName,
    CypherParser.RULE_parameter,
    CypherParser.RULE_propertyKeyName,
    CypherParser.RULE_variable,
    // this rule is used for usernames and roles.
    CypherParser.RULE_commandNameExpression,
    CypherParser.RULE_procedureResultItem,
    CypherParser.RULE_cypherVersion,
    CypherParser.RULE_cypher,
    CypherParser.RULE_labelType,
    CypherParser.RULE_relType,
    CypherParser.RULE_yieldItem,
    // Either enable the helper rules for lexer clashes,
    // or collect all console commands like below with symbolicNameString
    ...(consoleCommandsEnabled
      ? [
          CypherParser.RULE_useCompletionRule,
          CypherParser.RULE_listCompletionRule,
          CypherParser.RULE_serverCompletionRule,
          CypherParser.RULE_readCompletionRule,
          CypherParser.RULE_writeCompletionRule,
          CypherParser.RULE_autoCompletionRule,
        ]
      : [CypherParser.RULE_consoleCommand]),

    // Because of the overlap of keywords and identifiers in cypher
    // We will suggest keywords when users type identifiers as well
    // To avoid this we want custom completion for identifiers
    // Until we've covered all the ways we can reach symbolic name string we'll keep this here
    // Ideally we'd find another way to get around this issue
    CypherParser.RULE_symbolicNameString,
  ]);

  // Keep only keywords as suggestions
  const ignoredTokens = new Set<number>(
    Object.entries(lexerSymbols)
      .filter(
        ([, type]) =>
          type !== CypherTokenType.keyword &&
          type !== CypherTokenType.consoleCommand,
      )
      .map(([token]) => Number(token)),
  );

  const candidates = codeCompletion.collectCandidates(caretIndex);

  const ruleCompletions = Array.from(candidates.rules.entries()).flatMap(
    (candidate): CompletionItem[] => {
      const [ruleNumber, candidateRule] = candidate;
      if (ruleNumber === CypherParser.RULE_cypher) {
        return [
          ...cypherVersionCompletions(),
          {
            label: 'CYPHER',
            kind: CompletionItemKind.Keyword,
          },
        ];
      }

      if (ruleNumber === CypherParser.RULE_cypherVersion) {
        return versionCompletions();
      }

      if (ruleNumber === CypherParser.RULE_procedureResultItem) {
        const callContext = findParent(
          parsingResult.stopNode.parent,
          (x) => x instanceof CallClauseContext,
        );
        if (callContext instanceof CallClauseContext) {
          const procedureNameCtx = callContext.procedureName();
          const existingYieldItems = new Set(
            callContext.procedureResultItem().map((a) => a.getText()),
          );
          const name = getMethodName(procedureNameCtx);
          return procedureReturnCompletions(
            name,
            dbSchema,
            cypherVersion,
          ).filter((a) => !existingYieldItems.has(a?.label));
        }
      }

      if (ruleNumber === CypherParser.RULE_functionName) {
        return functionNameCompletions(
          candidateRule,
          tokens,
          dbSchema,
          cypherVersion,
        );
      }

      if (ruleNumber === CypherParser.RULE_procedureName) {
        return procedureNameCompletions(
          candidateRule,
          tokens,
          dbSchema,
          cypherVersion,
        );
      }

      if (ruleNumber === CypherParser.RULE_parameter) {
        return parameterCompletions(
          dbSchema,
          previousToken,
          tokens,
          inferExpectedParameterTypeFromContext(candidateRule, tokens),
        );
      }

      if (ruleNumber === CypherParser.RULE_propertyKeyName) {
        // Map literal keys are also parsed as "propertyKey"s even though
        // they are not considered propertyKeys by the database
        // We check if the parent mapLiteral is used as a literal
        // to avoid suggesting property keys when defining a map literal
        const parentRule = candidateRule.ruleList.at(-1);
        const grandParentRule = candidateRule.ruleList.at(-2);
        if (
          parentRule === CypherParser.RULE_map &&
          grandParentRule === CypherParser.RULE_literal
        ) {
          return [];
        }

        const greatGrandParentRule = candidateRule.ruleList.at(-3);
        // When propertyKey is used as postfix to an expr there are many false positives
        // because expression are very flexible. For this case we only suggest property
        // keys if the expr is a simple variable that is defined.
        // We still don't know the type of the variable we're completing without a symbol table
        // but it is likely to be a node/relationship
        if (
          parentRule === CypherParser.RULE_property &&
          grandParentRule == CypherParser.RULE_postFix &&
          greatGrandParentRule === CypherParser.RULE_expression2
        ) {
          const expr2 = parsingResult.stopNode?.parent?.parent?.parent;
          if (expr2 instanceof Expression2Context) {
            const variable = expr2.expression1().variable();
            const variablePosition = variable?.start?.start;
            const variableName = variable?.getText();
            if (
              !variableName ||
              !variablePosition ||
              !couldBeNodeOrRel(
                variablePosition,
                variableName,
                symbolsInfo?.symbolTables ?? [],
                parsingResult.collectedVariables,
              )
            ) {
              return [];
            }
          }
        }

        return propertyKeyCompletions(dbSchema);
      }

      if (ruleNumber === CypherParser.RULE_variable) {
        const parentRule = candidateRule.ruleList.at(-1);
        // some rules only define, never use variables
        if (
          typeof parentRule === 'number' &&
          rulesDefiningVariables.includes(parentRule)
        ) {
          return [];
        }

        return parsingResult.collectedVariables.map((variableNames) => ({
          label: variableNames,
          kind: CompletionItemKind.Variable,
        }));
      }

      if (ruleNumber === CypherParser.RULE_symbolicAliasName) {
        return completeAliasName({
          candidateRule,
          dbSchema,
          tokens,
          parsingResult,
        });
      }

      if (ruleNumber === CypherParser.RULE_commandNameExpression) {
        return completeSymbolicName({
          candidateRule,
          dbSchema,
          previousToken,
          tokens,
          parsingResult,
        });
      }
      if (
        ruleNumber === CypherParser.RULE_symbolicNameString &&
        candidateRule.ruleList.at(-1) ===
          CypherParser.RULE_multiLabelNodePattern
      ) {
        return completeNodeLabel(dbSchema, parsingResult, symbolsInfo);
      }

      if (
        ruleNumber === CypherParser.RULE_symbolicNameString &&
        candidateRule.ruleList.at(-1) ===
          CypherParser.RULE_multiRelTypeRelPattern
      ) {
        return completeRelationshipType(dbSchema, parsingResult, symbolsInfo);
      }

      if (ruleNumber === CypherParser.RULE_labelType) {
        return completeNodeLabel(dbSchema, parsingResult, symbolsInfo);
      }

      if (ruleNumber === CypherParser.RULE_relType) {
        return completeRelationshipType(dbSchema, parsingResult, symbolsInfo);
      }

      if (ruleNumber === CypherParser.RULE_labelExpression1) {
        const topExprIndex = candidateRule.ruleList.indexOf(
          CypherParser.RULE_labelExpression,
        );

        const topExprParent = candidateRule.ruleList[topExprIndex - 1];

        if (topExprParent === undefined) {
          //Changes to the grammar have added a case where we want to complete a labelExpression1 outside of a labelExpression (in comparisonExpression6)
          const patternExprIndex = candidateRule.ruleList.indexOf(
            CypherParser.RULE_labelExpression4,
          );
          const labelExpressionParent =
            candidateRule.ruleList[patternExprIndex - 1];
          if (
            labelExpressionParent === CypherParser.RULE_comparisonExpression6
          ) {
            return [
              ...allLabelCompletions(dbSchema),
              ...allReltypeCompletions(dbSchema),
            ];
          }
          return [];
        }

        if (topExprParent === CypherParser.RULE_nodePattern) {
          return completeNodeLabel(dbSchema, parsingResult, symbolsInfo);
        }

        if (topExprParent === CypherParser.RULE_relationshipPattern) {
          return completeRelationshipType(dbSchema, parsingResult, symbolsInfo);
        }

        return [
          ...allLabelCompletions(dbSchema),
          ...allReltypeCompletions(dbSchema),
        ];
      }

      // These are simple tokens that get completed as the wrong kind, due to a lexer conflict
      if (ruleNumber === CypherParser.RULE_useCompletionRule) {
        return [{ label: 'use', kind: CompletionItemKind.Event }];
      }

      if (ruleNumber === CypherParser.RULE_listCompletionRule) {
        return [{ label: 'list', kind: CompletionItemKind.Event }];
      }

      if (ruleNumber === CypherParser.RULE_serverCompletionRule) {
        return [{ label: 'server', kind: CompletionItemKind.Event }];
      }

      if (ruleNumber === CypherParser.RULE_readCompletionRule) {
        return [{ label: 'read', kind: CompletionItemKind.Event }];
      }

      if (ruleNumber === CypherParser.RULE_writeCompletionRule) {
        return [{ label: 'write', kind: CompletionItemKind.Event }];
      }

      if (ruleNumber === CypherParser.RULE_autoCompletionRule) {
        return [{ label: 'auto', kind: CompletionItemKind.Event }];
      }

      if (ruleNumber === CypherParser.RULE_yieldItem) {
        const showConstraintsEndContext = findParent(
          parsingResult.stopNode.parent,
          (x) => x instanceof ShowConstraintsEndContext,
        );
        const yieldClauseContext = findParent(
          parsingResult.stopNode.parent,
          (x) => x instanceof YieldClauseContext,
        );
        if (
          showConstraintsEndContext instanceof ShowConstraintsEndContext &&
          yieldClauseContext instanceof YieldClauseContext
        ) {
          const existingYieldItems = new Set(
            yieldClauseContext.yieldItem().map((a) => a.getText()),
          );
          return (dbSchema.constraintInfo?.fieldNames ?? [])
            .map((fieldName: string): CompletionItem => {
              return { label: fieldName, kind: CompletionItemKind.Variable };
            })
            .filter((a) => !existingYieldItems.has(a.label));
        }
      }

      return [];
    },
  );

  const snippetCompletions: CompletionItem[] = getSnippetCompletions(
    parsingResult,
    dbSchema,
    tokens,
    candidates,
    symbolsInfo,
  );
  const snippetTriggers = [
    CypherParser.RPAREN,
    CypherParser.RBRACKET,
    CypherParser.ARROW_LINE,
    CypherParser.ARROW_LEFT_HEAD,
  ];

  // if the completion was automatically triggered by a snippet trigger character
  // we should only return snippet completions
  if (
    previousToken !== undefined &&
    snippetTriggers.includes(previousToken.type) &&
    !manualTrigger
  ) {
    return snippetCompletions;
  }

  return [
    ...ruleCompletions,
    ...getTokenCompletions(candidates, ignoredTokens),
    ...snippetCompletions,
  ];
}

function getSnippetCompletions(
  parsingResult: ParsedStatement,
  dbSchema: DbSchema,
  tokens: Token[],
  candidates: CandidatesCollection,
  symbolsInfo: SymbolsInfo | undefined,
) {
  let snippetCompletions: CompletionItem[] = [];
  if (
    tokens.length > 4 &&
    candidates.tokens
      .keys()
      .toArray()
      .some((x) =>
        [
          CypherParser.ARROW_LINE,
          CypherParser.LPAREN,
          CypherParser.ARROW_RIGHT_HEAD,
          CypherParser.LBRACKET,
        ].includes(x),
      )
  ) {
    const parent = findParent(
      parsingResult.stopNode,
      (x) => x.parent instanceof PatternElementContext,
    )?.parent;

    const lastNode =
      parent instanceof PatternElementContext
        ? parent.children.findLast(
            (x) =>
              (x instanceof RelationshipPatternContext ||
                x instanceof NodePatternContext) &&
              !parsingResult.errorTracker.hasError(x),
          )
        : undefined;
    const finalNonEofToken = tokens.at(-2)!;

    if (
      lastNode &&
      [
        CypherParser.LT,
        CypherParser.ARROW_LEFT_HEAD,
        CypherParser.ARROW_LINE,
        CypherParser.MINUS,
      ].includes(finalNonEofToken.type)
    ) {
      const secondLastToken = tokens.at(-3)!;
      // case: ]-
      if (
        secondLastToken.type === CypherParser.RBRACKET &&
        lastNode instanceof RelationshipPatternContext
      ) {
        const shortPathCompletions = getShortPathCompletions(
          lastNode,
          symbolsInfo,
          dbSchema,
        );
        const cutSnippets = shortPathCompletions
          .filter((x) => x.label[0] === finalNonEofToken.text)
          .map((x) => {
            return {
              ...x,
              insertText: x.insertText.slice(1),
              label: x.label.slice(1, x.label.length),
            };
          });
        snippetCompletions = cutSnippets;
        // cases:
        // )<
        // )-
      } else if (
        secondLastToken.type === CypherParser.RPAREN &&
        lastNode instanceof NodePatternContext
      ) {
        const pathCompletions = getPathCompletions(
          lastNode,
          symbolsInfo,
          dbSchema,
        );
        const cutSnippets = pathCompletions
          .filter((x) => x.label[0] === finalNonEofToken.text)
          .map((x) => {
            return {
              ...x,
              insertText: x.insertText.slice(1),
              label: x.label.slice(1, x.label.length),
            };
          });
        snippetCompletions = cutSnippets;
        // case: )<-
        // Needed because the "-" will re-trigger completions
      } else if (
        tokens.at(-4)!.type === CypherParser.RPAREN &&
        [CypherParser.ARROW_LEFT_HEAD, CypherParser.LT].includes(
          secondLastToken.type,
        ) &&
        [CypherParser.ARROW_LINE, CypherParser.MINUS].includes(
          finalNonEofToken.type,
        ) &&
        lastNode instanceof NodePatternContext
      ) {
        const pathCompletions = getPathCompletions(
          lastNode,
          symbolsInfo,
          dbSchema,
        );
        const cutSnippets = pathCompletions
          .filter((x) => x.label[0] === '<')
          .map((x) => {
            return {
              ...x,
              insertText: x.insertText.slice(2),
              label: x.label.slice(2, x.label.length),
            };
          });
        snippetCompletions = cutSnippets;
      }
    } else if (
      lastNode instanceof RelationshipPatternContext &&
      finalNonEofToken.text === ']'
    ) {
      snippetCompletions = getShortPathCompletions(
        lastNode,
        symbolsInfo,
        dbSchema,
      );
    } else if (
      lastNode instanceof NodePatternContext &&
      finalNonEofToken.text === ')'
    ) {
      snippetCompletions = getPathCompletions(lastNode, symbolsInfo, dbSchema);
    }
  }
  return snippetCompletions;
}

type CompletionHelperArgs = {
  parsingResult: ParsedStatement;
  dbSchema: DbSchema;
  previousToken?: Token;
  tokens: Token[];
  candidateRule: ICandidateRule;
};

function completeAliasName({
  candidateRule,
  dbSchema,
  parsingResult,
}: CompletionHelperArgs): CompletionItem[] {
  // The rule for RULE_symbolicAliasName technically allows for spaces given that a dot is included in the name
  // so ALTER ALIAS a . b  FOR DATABASE neo4j is accepted by neo4j. It does however only drop the spaces for the alias
  // it becomes just a.b

  // The issue for us is that when we complete "ALTER ALIAS a " <- according to the grammar points say we could still be building a name
  // To handle this we check if the token after the first identifier in the rule is a space (as opposed to a dot)
  // if so we have a false positive and we return null to ignore the rule
  // symbolicAliasName: (symbolicNameString (DOT symbolicNameString)* | parameter);
  if (
    parsingResult.tokens[candidateRule.startTokenIndex + 1]?.type ===
    CypherLexer.SPACE
  ) {
    return [];
  }

  const rulesCreatingNewDb = [
    CypherParser.RULE_createDatabase,
    CypherParser.RULE_createCompositeDatabase,
  ];
  // avoid suggesting existing database names when creating a new database
  if (
    rulesCreatingNewDb.some((rule) => candidateRule.ruleList.includes(rule))
  ) {
    return [];
  }

  // For `CREATE ALIAS aliasName FOR DATABASE databaseName`
  // Should not suggest existing aliases for aliasName but should suggest existing databases for databaseName
  // so we return base suggestions if we're at the `aliasName` rule
  if (
    candidateRule.ruleList.includes(CypherParser.RULE_createAlias) &&
    candidateRule.ruleList.includes(CypherParser.RULE_aliasName)
  ) {
    return [];
  }

  const rulesThatOnlyAcceptAlias = [
    CypherParser.RULE_dropAlias,
    CypherParser.RULE_alterAlias,
    CypherParser.RULE_showAliases,
  ];
  if (
    rulesThatOnlyAcceptAlias.some((rule) =>
      candidateRule.ruleList.includes(rule),
    )
  ) {
    return (dbSchema.aliasNames ?? []).map((aliasName) => {
      const backtickedName = backtickIfNeeded(aliasName, 'dbName');
      const maybeInsertText = backtickedName
        ? { insertText: backtickedName }
        : {};
      return {
        label: aliasName,
        kind: CompletionItemKind.Value,
        ...maybeInsertText,
      };
    });
  }

  // Suggest both database and alias names when it's not alias specific or creating new alias or database
  return (dbSchema.databaseNames ?? [])
    .concat(dbSchema.aliasNames ?? [])
    .map((databaseName) => {
      const backtickedName = backtickIfNeeded(databaseName, 'dbName');
      const maybeInsertText = backtickedName
        ? { insertText: backtickedName }
        : {};

      return {
        label: databaseName,
        kind: CompletionItemKind.Value,
        ...maybeInsertText,
      };
    });
}

function completeSymbolicName({
  candidateRule,
  dbSchema,
  previousToken,
  tokens,
  parsingResult,
}: CompletionHelperArgs): CompletionItem[] {
  // parameters are valid values in all cases of symbolic name
  const parameterSuggestions = parameterCompletions(
    dbSchema,
    previousToken,
    tokens,
    ExpectedParameterType.String,
  );

  const rulesCreatingNewUserOrRole = [
    CypherParser.RULE_createUser,
    CypherParser.RULE_createRole,
  ];

  const previousQueryToken = findPreviousQueryToken(
    parsingResult.tokens,
    candidateRule.startTokenIndex,
  );
  const afterToToken = previousQueryToken?.type === CypherParser.TO;
  const ruleList = candidateRule.ruleList;

  // avoid suggesting existing user names or role names when creating a new one
  if (
    rulesCreatingNewUserOrRole.some((rule) => ruleList.includes(rule)) ||
    // We are suggesting an user as target for the renaming
    //      RENAME USER existing TO target
    // so target should be non-existent
    (ruleList.includes(CypherParser.RULE_renameUser) && afterToToken)
  ) {
    return parameterSuggestions;
  }

  const rulesThatAcceptExistingUsers = [
    CypherParser.RULE_dropUser,
    CypherParser.RULE_renameUser,
    CypherParser.RULE_alterUser,
    CypherParser.RULE_userNames,
  ];

  if (rulesThatAcceptExistingUsers.some((rule) => ruleList.includes(rule))) {
    const result = [
      ...parameterSuggestions,
      ...(dbSchema.userNames ?? []).map((userName) => ({
        label: userName,
        kind: CompletionItemKind.Value,
      })),
    ];

    return result;
  }

  const rulesThatAcceptExistingRoles = [
    CypherParser.RULE_roleNames,
    CypherParser.RULE_dropRole,
    CypherParser.RULE_renameRole,
  ];

  if (rulesThatAcceptExistingRoles.some((rule) => ruleList.includes(rule))) {
    return [
      ...parameterSuggestions,
      ...(dbSchema.roleNames ?? []).map((roleName) => ({
        label: roleName,
        kind: CompletionItemKind.Value,
      })),
    ];
  }

  return parameterSuggestions;
}
