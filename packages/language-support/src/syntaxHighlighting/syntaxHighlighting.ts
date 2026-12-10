import type { TerminalNode, Token } from 'antlr4ng';
import { ParseTreeWalker } from 'antlr4ng';

import type {
  AccessModeArgsContext,
  AllReduceExpressionInvalidArgumentsContext,
  AllReduceExpressionValidArgumentsContext,
  ArrowLineContext,
  AnnotationParameterLiteralContext,
  AutoCompletionRuleContext,
  BooleanLiteralContext,
  ConsoleCommandContext,
  CypherOptionNameContext,
  CypherOptionValueContext,
  ExistsExpressionContext,
  FunctionNameContext,
  InterpolatedElementDoubleContext,
  InterpolatedElementSingleContext,
  KeywordLiteralContext,
  LabelNameContext,
  LabelOrRelTypeContext,
  LabelTypeContext,
  LeftArrowContext,
  ListItemsPredicateContext,
  NormalizeFunctionContext,
  NumberLiteralContext,
  ParameterContext,
  ParameterNameContext,
  ParamsArgsContext,
  ProcedureNameContext,
  ProcedureResultItemContext,
  PropertyExistsPredicateContext,
  PropertyKeyNameContext,
  ReduceExpressionContext,
  RightArrowContext,
  ServerCompletionRuleContext,
  ShortestPathPatternContext,
  StringLiteralContext,
  StringsLiteralContext,
  SymbolicNameStringContext,
  TrimFunctionContext,
  UseCompletionRuleContext,
  VariableContext,
  VectorDistanceFunctionContext,
  VectorFunctionContext,
  VectorNormFunctionContext,
} from '../generated-parser/CypherCmdParser.js';

import type { SemanticTokensLegend } from 'vscode-languageserver-types';
import { SemanticTokenTypes } from 'vscode-languageserver-types';
import { CypherCmdLexer as CypherLexer } from '../generated-parser/CypherCmdLexer.js';
import { CypherCmdParserListener as CypherParserListener } from '../generated-parser/CypherCmdParserListener.js';
import { CypherTokenType } from '../lexerSymbols.js';
import type { ParsedCypherToken } from './syntaxHighlightingHelper.js';
import {
  BracketType,
  computeTokenKey,
  getCypherTokenType,
  getTokenPosition,
  removeOverlappingTokens,
  shouldAssignTokenType,
  sortTokens,
  toParsedTokens,
} from './syntaxHighlightingHelper.js';
import type { ParsingResult } from '../cypherLanguageService/parserWrapper/parserWrapper.js';
import { createParsingResult } from '../cypherLanguageService/parserWrapper/parserWrapper.js';

export const syntaxHighlightingLegend: SemanticTokensLegend = {
  tokenModifiers: [],
  tokenTypes: Object.keys(SemanticTokenTypes),
};

const semanticTokenTypesNumber: Map<string, number> = new Map(
  syntaxHighlightingLegend.tokenTypes.map((tokenType, i) => [tokenType, i]),
);

export function mapCypherToSemanticTokenIndex(
  cypherTokenType: CypherTokenType,
): number | undefined {
  const tokenMappings: { [key in CypherTokenType]?: SemanticTokenTypes } = {
    [CypherTokenType.comment]: SemanticTokenTypes.comment,
    [CypherTokenType.predicateFunction]: SemanticTokenTypes.function,
    [CypherTokenType.keyword]: SemanticTokenTypes.keyword,
    [CypherTokenType.keywordLiteral]: SemanticTokenTypes.string,
    [CypherTokenType.stringLiteral]: SemanticTokenTypes.string,
    [CypherTokenType.numberLiteral]: SemanticTokenTypes.number,
    [CypherTokenType.booleanLiteral]: SemanticTokenTypes.number,
    [CypherTokenType.operator]: SemanticTokenTypes.operator,
    [CypherTokenType.separator]: SemanticTokenTypes.operator,
    [CypherTokenType.punctuation]: SemanticTokenTypes.operator,
    [CypherTokenType.paramDollar]: SemanticTokenTypes.namespace,
    [CypherTokenType.paramValue]: SemanticTokenTypes.parameter,
    [CypherTokenType.interpolationDelimiter]: SemanticTokenTypes.namespace,
    [CypherTokenType.property]: SemanticTokenTypes.property,
    [CypherTokenType.setting]: SemanticTokenTypes.enum,
    [CypherTokenType.settingValue]: SemanticTokenTypes.enumMember,
    [CypherTokenType.label]: SemanticTokenTypes.type,
    [CypherTokenType.variable]: SemanticTokenTypes.variable,
    [CypherTokenType.symbolicName]: SemanticTokenTypes.variable,
    [CypherTokenType.consoleCommand]: SemanticTokenTypes.macro,
  };

  const semanticTokenType = tokenMappings[cypherTokenType];

  if (semanticTokenType) {
    return semanticTokenTypesNumber.get(semanticTokenType);
  }

  return undefined;
}

class SyntaxHighlighter extends CypherParserListener {
  colouredTokens: Map<string, ParsedCypherToken> = new Map();

  constructor(colouredTokens: Map<string, ParsedCypherToken>) {
    super();
    this.colouredTokens = colouredTokens;
  }

  private addToken(token: Token, tokenType: CypherTokenType, tokenStr: string) {
    if (token.start >= 0) {
      const tokenPosition = getTokenPosition(token);

      toParsedTokens(tokenPosition, tokenType, tokenStr, token).forEach(
        (token) => {
          const tokenKey = computeTokenKey(token.position, token.token.length);
          this.colouredTokens.set(tokenKey, token);
        },
      );
    }
  }

  exitInterpolatedElementSingle = (ctx: InterpolatedElementSingleContext) => {
    if (ctx.INTERPOLATED_EXPR_START_SINGLE() && ctx.RCURLY()) {
      const lCurly = ctx.INTERPOLATED_EXPR_START_SINGLE()!;
      this.addToken(
        lCurly.symbol,
        CypherTokenType.interpolationDelimiter,
        lCurly.getText(),
      );
      const rCurly = ctx.RCURLY()!;
      this.addToken(
        rCurly.symbol,
        CypherTokenType.interpolationDelimiter,
        rCurly.getText(),
      );
    } else {
      if (ctx.start) {
        this.addToken(ctx.start, CypherTokenType.stringLiteral, ctx.getText());
      }
    }
  };

  exitInterpolatedElementDouble = (ctx: InterpolatedElementDoubleContext) => {
    if (ctx.INTERPOLATED_EXPR_START_DOUBLE() && ctx.RCURLY()) {
      const lCurly = ctx.INTERPOLATED_EXPR_START_DOUBLE()!;
      this.addToken(
        lCurly.symbol,
        CypherTokenType.interpolationDelimiter,
        lCurly.getText(),
      );
      const rCurly = ctx.RCURLY()!;
      this.addToken(
        rCurly.symbol,
        CypherTokenType.interpolationDelimiter,
        rCurly.getText(),
      );
    } else {
      if (ctx.start) {
        this.addToken(ctx.start, CypherTokenType.stringLiteral, ctx.getText());
      }
    }
  };

  exitCypherOptionValue = (ctx: CypherOptionValueContext) => {
    if (ctx.start) {
      this.addToken(ctx.start, CypherTokenType.settingValue, ctx.getText());
    }
  };

  exitCypherOptionName = (ctx: CypherOptionNameContext) => {
    if (ctx.start) {
      this.addToken(ctx.start, CypherTokenType.setting, ctx.getText());
    }
  };

  exitLabelName = (ctx: LabelNameContext) => {
    if (ctx.start) {
      this.addToken(ctx.start, CypherTokenType.label, ctx.getText());
    }
  };

  exitLabelType = (ctx: LabelTypeContext) => {
    const labelName = ctx.symbolicNameString()?.start;
    if (labelName && labelName.text) {
      this.addToken(labelName, CypherTokenType.label, labelName.text);
    }
  };

  exitLabelOrRelType = (ctx: LabelOrRelTypeContext) => {
    // Error recovery can insert a LabelOrRelType node with no text
    // See for example CREATE CONSTRAINT FOR (node)
    const labelName = ctx.symbolicNameString()?.start;
    if (labelName && labelName.text) {
      this.addToken(labelName, CypherTokenType.label, labelName.text);
    }
  };

  exitLeftArrow = (ctx: LeftArrowContext) => {
    if (ctx.start) {
      this.addToken(ctx.start, CypherTokenType.separator, ctx.getText());
    }
  };

  exitArrowLine = (ctx: ArrowLineContext) => {
    if (ctx.start) {
      this.addToken(ctx.start, CypherTokenType.separator, ctx.getText());
    }
  };

  exitRightArrow = (ctx: RightArrowContext) => {
    if (ctx.start) {
      this.addToken(ctx.start, CypherTokenType.separator, ctx.getText());
    }
  };

  exitShortestPathPattern = (ctx: ShortestPathPatternContext) => {
    const shortestFunction = ctx.SHORTEST_PATH()
      ? ctx.SHORTEST_PATH()
      : ctx.ALL_SHORTEST_PATHS();
    if (shortestFunction) {
      this.colourFunction(shortestFunction);
    }
  };

  exitAllReduceExpressionValidArguments = (
    ctx: AllReduceExpressionValidArgumentsContext,
  ) => {
    this.colourPredicateFunction(ctx.ALLREDUCE());
  };

  exitAllReduceExpressionInvalidArguments = (
    ctx: AllReduceExpressionInvalidArgumentsContext,
  ) => {
    this.colourPredicateFunction(ctx.ALLREDUCE());
  };

  exitVectorFunction = (ctx: VectorFunctionContext) => {
    this.colourFunction(ctx.VECTOR());
  };

  exitVectorDistanceFunction = (ctx: VectorDistanceFunctionContext) => {
    this.colourFunction(ctx.VECTOR_DISTANCE());
  };

  exitVectorNormFunction = (ctx: VectorNormFunctionContext) => {
    this.colourFunction(ctx.VECTOR_NORM());
  };

  exitNormalizeFunction = (ctx: NormalizeFunctionContext) => {
    this.colourFunction(ctx.NORMALIZE());
  };

  exitTrimFunction = (ctx: TrimFunctionContext) => {
    this.colourFunction(ctx.TRIM());
  };

  exitPropertyExistsPredicate = (ctx: PropertyExistsPredicateContext) => {
    this.colourPredicateFunction(ctx.PROPERTY_EXISTS());
  };

  exitExistsExpression = (ctx: ExistsExpressionContext) => {
    this.colourPredicateFunction(ctx.EXISTS());
  };

  exitFunctionName = (ctx: FunctionNameContext) => {
    this.colourMethodName(ctx, CypherTokenType.function);
  };

  exitProcedureName = (ctx: ProcedureNameContext) => {
    this.colourMethodName(ctx, CypherTokenType.procedure);
  };

  private colourMethodName(
    ctx: FunctionNameContext | ProcedureNameContext,
    tokenType: CypherTokenType.function | CypherTokenType.procedure,
  ) {
    const namespace = ctx.namespace();

    namespace.symbolicNameString().forEach((namespaceName) => {
      if (namespaceName.start) {
        this.addToken(namespaceName.start, tokenType, namespaceName.getText());
      }
    });

    const nameOfMethod = ctx.symbolicNameString();
    if (nameOfMethod.start) {
      this.addToken(nameOfMethod.start, tokenType, nameOfMethod.getText());
    }
  }

  private colourPredicateFunction = (ctx: TerminalNode) => {
    this.addToken(ctx.symbol, CypherTokenType.predicateFunction, ctx.getText());
  };

  private colourFunction = (ctx: TerminalNode) => {
    this.addToken(ctx.symbol, CypherTokenType.function, ctx.getText());
  };

  exitVariable = (ctx: VariableContext) => {
    if (ctx.start) {
      this.addToken(ctx.start, CypherTokenType.variable, ctx.getText());
    }
  };

  exitParameterName = (ctx: ParameterNameContext) => {
    if (ctx.start) {
      this.addToken(ctx.start, CypherTokenType.variable, ctx.getText());
    }
  };

  exitProcedureResultItem = (ctx: ProcedureResultItemContext) => {
    if (ctx.start) {
      this.addToken(ctx.start, CypherTokenType.variable, ctx.getText());
    }
  };

  exitPropertyKeyName = (ctx: PropertyKeyNameContext) => {
    // FIXME Is this correct in this case for all cases, not just simple properties?
    if (ctx.start) {
      this.addToken(ctx.start, CypherTokenType.property, ctx.getText());
    }
  };

  // TODO Do we need this one and the one below?
  exitStringLiteral = (ctx: StringLiteralContext) => {
    if (ctx.start) {
      this.addToken(ctx.start, CypherTokenType.stringLiteral, ctx.getText());
    }
  };

  exitStringsLiteral = (ctx: StringsLiteralContext) => {
    if (ctx.start) {
      this.addToken(ctx.start, CypherTokenType.stringLiteral, ctx.getText());
    }
  };

  exitBooleanLiteral = (ctx: BooleanLiteralContext) => {
    // Normally booleans are coloured as numbers in other languages
    if (ctx.start) {
      this.addToken(ctx.start, CypherTokenType.booleanLiteral, ctx.getText());
    }
  };

  exitAnnotationParameterLiteral = (ctx: AnnotationParameterLiteralContext) => {
    const boolean = ctx.TRUE() || ctx.FALSE();
    if (boolean) {
      this.addToken(
        boolean.symbol,
        CypherTokenType.booleanLiteral,
        boolean.getText(),
      );
    }

    const keywordLiteral = ctx.INF() ?? ctx.INFINITY() ?? ctx.NAN();
    if (keywordLiteral) {
      this.addToken(
        keywordLiteral.symbol,
        CypherTokenType.keywordLiteral,
        keywordLiteral.getText(),
      );
    }
  };

  exitNumberLiteral = (ctx: NumberLiteralContext) => {
    if (ctx.start) {
      this.addToken(ctx.start, CypherTokenType.numberLiteral, ctx.getText());
    }
  };

  exitKeywordLiteral = (ctx: KeywordLiteralContext) => {
    if (ctx.start) {
      this.addToken(ctx.start, CypherTokenType.keywordLiteral, ctx.getText());
    }
  };

  exitParameter = (ctx: ParameterContext) => {
    const dollar = ctx.DOLLAR();
    const parameterName = ctx.parameterName();
    this.addToken(dollar.symbol, CypherTokenType.paramDollar, dollar.getText());
    if (parameterName.start) {
      this.addToken(
        parameterName.start,
        CypherTokenType.paramValue,
        parameterName.getText(),
      );
    }
  };

  exitListItemsPredicate = (ctx: ListItemsPredicateContext) => {
    const any = ctx.ANY();
    const all = ctx.ALL();
    const none = ctx.NONE();
    const single = ctx.SINGLE();

    if (any) this.colourPredicateFunction(any);
    if (all) this.colourPredicateFunction(all);
    if (none) this.colourPredicateFunction(none);
    if (single) this.colourPredicateFunction(single);
  };

  exitReduceExpression = (ctx: ReduceExpressionContext) => {
    this.colourPredicateFunction(ctx.REDUCE());
  };

  exitSymbolicNameString = (ctx: SymbolicNameStringContext) => {
    if (ctx.start) {
      this.addToken(ctx.start, CypherTokenType.symbolicName, ctx.getText());
    }
  };

  // Fix coloring of colon in console commands (operator -> consoleCommand)
  exitConsoleCommand = (ctx: ConsoleCommandContext) => {
    const colon = ctx.COLON();
    this.addToken(
      colon.symbol,
      CypherTokenType.consoleCommand,
      colon.getText(),
    );
  };

  // console commands that clash with cypher keywords
  exitUseCompletionRule = (ctx: UseCompletionRuleContext) => {
    const use = ctx.USE();

    this.addToken(use.symbol, CypherTokenType.consoleCommand, use.getText());
  };

  exitServerCompletionRule = (ctx: ServerCompletionRuleContext) => {
    const server = ctx.SERVER();

    this.addToken(
      server.symbol,
      CypherTokenType.consoleCommand,
      server.getText(),
    );
  };

  exitAutoCompletionRule = (ctx: AutoCompletionRuleContext) => {
    const auto = ctx.AUTO();

    this.addToken(auto.symbol, CypherTokenType.consoleCommand, auto.getText());
  };

  exitParamsArgs = (ctx: ParamsArgsContext) => {
    const clear = ctx.CLEAR();
    if (clear) {
      this.addToken(
        clear.symbol,
        CypherTokenType.consoleCommand,
        clear.getText(),
      );
    }

    const list = ctx.listCompletionRule()?.LIST();
    if (list) {
      this.addToken(
        list.symbol,
        CypherTokenType.consoleCommand,
        list.getText(),
      );
    }
  };

  exitAccessModeArgs = (ctx: AccessModeArgsContext) => {
    const read = ctx.readCompletionRule()?.READ();
    if (read) {
      this.addToken(
        read.symbol,
        CypherTokenType.consoleCommand,
        read.getText(),
      );
    }

    const write = ctx.writeCompletionRule()?.WRITE();
    if (write) {
      this.addToken(
        write.symbol,
        CypherTokenType.consoleCommand,
        write.getText(),
      );
    }
  };
}

function colourLexerTokens(tokens: Token[]) {
  const result = new Map<string, ParsedCypherToken>();
  const bracketsLevel = new Map<BracketType, number>([
    [BracketType.curly, -1],
    [BracketType.bracket, -1],
    [BracketType.parenthesis, -1],
  ]);

  let i = 0;
  let moreToProcess = true;

  while (i < tokens.length && moreToProcess) {
    const token = tokens.at(i)!;
    const nextToken = tokens.at(i + 1);
    if (shouldAssignTokenType(token)) {
      const { tokenType, finished: tokenFinished } = getCypherTokenType(
        token,
        nextToken,
      );
      const tokenPosition = getTokenPosition(token);
      let tokenStr = token.text ?? '';

      if (!tokenFinished) {
        tokens.slice(i + 1, tokens.length).forEach((nextToken) => {
          if (nextToken.type !== CypherLexer.EOF) {
            tokenStr += nextToken.text;
          }
        });
        moreToProcess = false;
      }
      toParsedTokens(
        tokenPosition,
        tokenType,
        tokenStr,
        token,
        bracketsLevel,
      ).forEach((t) => {
        const tokenKey = computeTokenKey(t.position, t.length);
        result.set(tokenKey, t);
      });
    }
    ++i;
  }

  return result;
}

export interface HighlightSyntaxOptions {
  consoleCommandsEnabled?: boolean;
}

/**
 * Variant that accepts an already-computed parse, so CypherLanguageService can reuse
 * its cache. Not re-exported from index.ts: ParsingResult exposes the generated ANTLR
 * parser, which would drag the whole parser into the public API.
 */
export function highlightSyntaxWithParsingResult(
  query: string,
  {
    consoleCommandsEnabled = true,
    parsingResult,
  }: HighlightSyntaxOptions & { parsingResult?: ParsingResult } = {},
): ParsedCypherToken[] {
  const resolvedParsingResult =
    parsingResult ?? createParsingResult(query, { consoleCommandsEnabled });
  const statements = resolvedParsingResult.statementsParsing;

  /* Get a second pass at the colouring correcting the colours
     using structural information from the parsing tree
  
     This allows to correctly colour things that are
     recognized as keywords by the lexer in positions
     where they are not keywords (e.g. MATCH (MATCH: MATCH))
  */
  const allColouredTokens: Map<string, ParsedCypherToken> = new Map();
  statements.forEach((statement) => {
    const tokens = statement.tokens;

    // Get a first pass at the colouring using only the lexer
    const lexerTokens: Map<string, ParsedCypherToken> =
      colourLexerTokens(tokens);
    const treeSyntaxHighlighter = new SyntaxHighlighter(lexerTokens);

    ParseTreeWalker.DEFAULT.walk(treeSyntaxHighlighter, statement.ctx);

    treeSyntaxHighlighter.colouredTokens.forEach((value, key) =>
      allColouredTokens.set(key, value),
    );
  });

  // When we push to the builder, tokens need to be sorted in ascending
  // starting position i.e. as we find them when we read them from left
  // to right, and from top to bottom in the file
  //
  // After that we should remove overlapping tokens. We need this because
  // certain tokens are double coloured by the lexer and the parsing tree, but
  // their positions in the map of Position -> ParsedToken are different
  //
  // Example: -1 would be split as [-, UNSIGNED_DECIMAL_INTEGER] by the lexer
  // (2 tokens), but as a unique numeric literal by the parsing tree
  const result = removeOverlappingTokens(
    sortTokens(Array.from(allColouredTokens.values())),
  );

  return result;
}

export function highlightSyntax(
  query: string,
  options: HighlightSyntaxOptions = {},
): ParsedCypherToken[] {
  return highlightSyntaxWithParsingResult(query, options);
}
