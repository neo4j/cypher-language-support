import type { CommonTokenStream, Token } from 'antlr4ng';
import { ErrorNode, ParserRuleContext, TerminalNode } from 'antlr4ng';
import { CypherCmdLexer } from '../generated-parser/CypherCmdLexer.js';
import type {
  AddPropContext,
  AllPathContext,
  AllReduceExpressionInvalidArgumentsContext,
  AllReduceExpressionValidArgumentsContext,
  AllShortestPathContext,
  AlterAuthRuleContext,
  AlterCommandContext,
  AlterCurrentGraphTypeContext,
  AnnotationContext,
  AnnotationParametersContext,
  AnnotationParameterLiteralContext,
  AnyPathContext,
  AnyShortestPathContext,
  ArcTypePointingRightContext,
  ArrowLineContext,
  AuthRuleSetClauseContext,
  BooleanLiteralContext,
  CallClauseContext,
  CaseAlternativeContext,
  CaseExpressionContext,
  ChronologicalComparisonContext,
  ClauseContext,
  CollectExpressionContext,
  ColumnNameListContext,
  CombinedSpecificationClauseContext,
  CommandContext,
  CommandNodePatternContext,
  CommandOptionsContext,
  CommandRelPatternContext,
  ConsoleCommandContext,
  LambdaContext,
  ConstraintIsNotNullContext,
  ConstraintIsUniqueContext,
  ConstraintKeyContext,
  ConstraintTypedContext,
  CountExpressionContext,
  CountStarContext,
  CreateAliasContext,
  CreateAuthRuleContext,
  CreateClauseContext,
  CreateCommandContext,
  CreateConstraintContext,
  CreateDatabaseContext,
  CreateFulltextIndexContext,
  CreateIndex_Context,
  CreateSecretContext,
  CreateVectorIndexContext,
  CreateVirtualGraphDatabaseContext,
  DeleteClauseContext,
  DerivedPropertyContext,
  DerivedPropertyListContext,
  DestinationKeyContext,
  DynamicAnyAllExpressionContext,
  DynamicPropertyContext,
  EdgeTableContext,
  EdgeTableListContext,
  EdgeTablesContext,
  EdgeTypeSpecificationContext,
  ElseBranchContext,
  ExistsExpressionContext,
  Expression10Context,
  Expression2Context,
  Expression5Context,
  Expression6Context,
  Expression7Context,
  Expression8Context,
  Expression9Context,
  ExtendedCaseAlternativeContext,
  ExtendedCaseExpressionContext,
  FilterClauseContext,
  ForeachClauseContext,
  ForListClauseContext,
  FunctionInvocationContext,
  GraphTypeSpecificationBodyContext,
  GraphTypeSpecificationContext,
  HintContext,
  ImpliedLabelSetContext,
  ImpliesContext,
  IndexPostfixContext,
  IndexSpecificationClauseContext,
  InsertClauseContext,
  KeywordLiteralContext,
  LabelAndPropertiesContext,
  LabelAndPropertiesListContext,
  LabelComparisonContext,
  LabelExpression4Context,
  LabelExpressionContext,
  LabelOrRelTypeContext,
  LabelTypeContext,
  LetClauseContext,
  LetItemContext,
  LimitContext,
  ListComprehensionContext,
  ListItemsPredicateContext,
  ListLiteralContext,
  LocalFunctionDefinitionContext,
  LocalInputFieldsSignatureContext,
  LocalOutputFieldsSignatureContext,
  LocalProcedureDefinitionContext,
  MapComprehensionForListContext,
  MapComprehensionForMapContext,
  MapContext,
  MapOrParameterContext,
  MapProjectionContext,
  MatchClauseContext,
  MergeActionContext,
  MergeClauseContext,
  MultiLabelNodePatternContext,
  NamespaceContext,
  NextStatementContext,
  NodeTableContext,
  NodeTableListContext,
  NodeTablesContext,
  NodeTypeInSituReferenceContext,
  NodeTypeSpecificationContext,
  NormalFormComparisonContext,
  NormalizeFunctionContext,
  NullComparisonContext,
  NumberLiteralContext,
  ParameterContext,
  ParenthesizedExpressionContext,
  PathLengthContext,
  PathPatternNonEmptyContext,
  PatternComprehensionContext,
  PatternContext,
  PatternElementContext,
  PatternListContext,
  ProcedureNameContext,
  PropertiesAreContext,
  PropertyContext,
  PropertyTypeListContext,
  QualifiedTableNameContext,
  QueryBodyContext,
  QueryWithLocalDefinitionsContext,
  RangePostfixContext,
  ReduceExpressionContext,
  RelTypeContext,
  ReturnBodyContext,
  ReturnClauseContext,
  ReturnItemContext,
  ReturnItemsContext,
  RightArrowContext,
  SearchClauseContext,
  SetClauseContext,
  SetPropContext,
  SetPropsContext,
  SetVirtualGraphDatasourceContext,
  SetVirtualGraphMappingContext,
  SetVirtualGraphSecretContext,
  ShortestGroupContext,
  ShowCommandYieldContext,
  ShowCommandYieldWhereContext,
  SkipContext,
  SourceKeyContext,
  StatementsOrCommandsContext,
  StringAndListComparisonContext,
  SubqueryClauseContext,
  SubqueryScopeContext,
  TableKeyContext,
  TableLabelContext,
  TablePropertiesContext,
  TableReferenceContext,
  TrimFunctionContext,
  TypeComparisonContext,
  TypeContext,
  TypeListSuffixContext,
  TypeNameContext,
  TypeNullabilityContext,
  TypePartContext,
  UnionContext,
  UnwindClauseContext,
  UseClauseContext,
  VectorDistanceFunctionContext,
  VectorFunctionContext,
  VectorNormFunctionContext,
  VirtualGraphDatasourceContext,
  VirtualGraphMappingContext,
  VirtualGraphSpecificationContext,
  WeightedSourceContext,
  WhenBranchContext,
  WhenContext,
  WhereClauseContext,
  WithClauseContext,
  WithPropertiesContext,
} from '../generated-parser/CypherCmdParser.js';
import {
  ExpressionContext,
  GraphTypeElementContext,
  LabelExpression2Context,
  LabelExpression3Context,
  MapProjectionElementContext,
  NodePatternContext,
  ParenthesizedPathContext,
  PropertyTypeContext,
  QuantifierContext,
  RelationshipPatternContext,
} from '../generated-parser/CypherCmdParser.js';
import { CypherCmdParserVisitor } from '../generated-parser/CypherCmdParserVisitor.js';
import type {
  Chunk,
  CommentChunk,
  Group,
  IndentationModifier,
  RegularChunk,
  SyntaxErrorChunk,
} from './formattingHelpers.js';
import {
  DEFAULT_MAX_COL,
  fillInRegularChunkGroupSizes,
  findTargetToken,
  getParseTreeAndTokens,
  INTERNAL_FORMAT_ERROR_MESSAGE,
  isComment,
  verifyGroupSizes,
  wantsToBeConcatenated,
  wantsToBeLowerCase,
  wantsToBeUpperCase,
} from './formattingHelpers.js';
import { chunksToFormattedString } from './layoutEngine.js';

const MISSING = '<missing';

interface RawTerminalOptions {
  lowerCase?: boolean;
  upperCase?: boolean;
  spacingChoice?: SpacingChoice;
  dontConcatenate?: boolean;
}

type SpacingChoice = 'SPACE_AFTER' | 'EXTRA_SPACE';

class TreePrintVisitor extends CypherCmdParserVisitor<void> {
  formattingOptions: FormattingOptions | undefined;
  root: StatementsOrCommandsContext;
  query: string;
  chunkList: Chunk[] = [];
  targetToken?: number;
  cursorPos = 0;
  indentId = 0;
  // Indentation that has been added but not yet ended
  indentStack: IndentationModifier[] = [];
  groupID = 0;
  // Groups that should be appended to the next chunk
  pendingGroups: Group[] = [];
  // Groups that have been started but not yet ended
  groupStack: Group[] = [];
  previousTokenIndex: number = -1;
  unParseable: string = '';
  unParseableStart: number | undefined;
  firstUnParseableToken: Token | undefined;
  private errorNodesByIndex: Map<number, ErrorNode> = new Map();
  private lastVisitedErrorNode: number = -1;

  constructor(
    formattingOptions: FormattingOptions | undefined,
    private tokenStream: CommonTokenStream,
    root: StatementsOrCommandsContext,
    query: string,
    unParseable: string | undefined,
    firstUnParseableToken: Token | undefined,
  ) {
    super();
    this.formattingOptions = formattingOptions;
    this.root = root;
    this.query = query;
    if (unParseable) {
      this.unParseable = unParseable;
    }
    if (firstUnParseableToken) {
      this.firstUnParseableToken = firstUnParseableToken;
      this.unParseableStart = firstUnParseableToken.tokenIndex;
    }
    this._collectErrorNodes(this.root);
  }

  format = () => {
    this._visit(this.root);
    this._emitResidualErrorNodes();
    this.fillInGroupSizes();
    const maxColumn = Math.max(
      0,
      this.formattingOptions?.maxColumn ?? DEFAULT_MAX_COL,
    );
    const result = chunksToFormattedString(this.chunkList, maxColumn);
    this.cursorPos += result.cursorPos;
    const resultString = result.formatted + this.unParseable;
    const originalNonWhitespaceCount = this.query.replace(/\s/g, '').length;
    const formattedNonWhitespaceCount = resultString.replace(/\s/g, '').length;

    // Do not return the formatting result if we have accidentally modified it beyond
    // whitespace changes. If we did so even when there wasn't a syntax error,
    // it should raise an internal error. If there is a syntax error, we do not guarantee
    // we can format the query.
    if (originalNonWhitespaceCount !== formattedNonWhitespaceCount) {
      if (this.unParseable && this.firstUnParseableToken) {
        throw new Error(
          `Unable to format query due to syntax error near ${this.firstUnParseableToken?.text} at line ${this.firstUnParseableToken?.line}`,
        );
      }
      throw new Error(INTERNAL_FORMAT_ERROR_MESSAGE);
    }
    return resultString;
  };

  fillInGroupSizes = () => {
    let activeGroups: Group[] = [];
    for (const chunk of this.chunkList) {
      activeGroups = activeGroups.concat(chunk.groupsStarting);
      if (chunk.type === 'REGULAR') {
        fillInRegularChunkGroupSizes(chunk, activeGroups);
      } else if (chunk.type === 'COMMENT') {
        // If we have a hard-break comment, i.e. one that is on its own line (and thus part of the chunkList)
        // the groups it is a part of will always break.
        activeGroups.forEach((group) => {
          group.shouldBreak = true;
        });
      }
      chunk.groupsEnding.forEach((group) => {
        if (group.dbgText.at(-1) === ' ') {
          group.size--;
          group.dbgText = group.dbgText.slice(0, -1);
        }
        // PERF: this is O(n) and doesn't really need to be.
        activeGroups = activeGroups.filter((g) => g.id !== group.id);
      });
    }
    // If we made an error when calculating the group sizes, that counts as an internal bug.
    verifyGroupSizes(this.chunkList);
  };

  lastInChunkList = () => this.chunkList.at(-1)!;

  breakLine = () => {
    // If there are active groups currently (such as when breakLine is called in EXISTS or
    // CASE statements), they should all break.
    this.groupStack.forEach((group) => {
      group.shouldBreak = true;
    });
    this.mustBreakBetween();
  };

  // If two tokens should never be split, concatenate them into one chunk
  concatenate = () => {
    // Loop since we might have multiple comments or special chunks anywhere, e.g. [b, C, C, a, C]
    // but we should still be able to concatenate a, b to ba
    const indices: number[] = [];
    for (let i = this.chunkList.length - 1; i >= 0; i--) {
      if (!(this.chunkList[i]?.type === 'COMMENT')) {
        indices.push(i);
        if (indices.length === 2) {
          break;
        }
      }
    }
    if (indices.length < 2) {
      return;
    }
    if (
      this.chunkList[indices[0]!]?.type !== 'REGULAR' ||
      this.chunkList[indices[1]!]?.type !== 'REGULAR'
    ) {
      return;
    }
    const suffix = this.chunkList.splice(indices[0]!, 1)[0]!;
    const prefix = this.chunkList[indices[1]!]!;
    const hasCursor = prefix.isCursor || suffix.isCursor;
    if (suffix.isCursor) {
      this.cursorPos += prefix.text.length;
    }
    const chunk: RegularChunk = {
      type: 'REGULAR',
      text: prefix.text + suffix.text,
      doubleBreak: suffix.doubleBreak,
      groupsStarting: prefix.groupsStarting.concat(suffix.groupsStarting),
      groupsEnding: prefix.groupsEnding.concat(suffix.groupsEnding),
      indentation: prefix.indentation.concat(suffix.indentation),
      mustBreak: prefix.mustBreak || suffix.mustBreak,
      comment: (prefix.comment || '') + (suffix.comment || '') || undefined,
      ...(hasCursor && { isCursor: true }),
    };
    this.chunkList[indices[1]!] = chunk;
  };

  /**
   * Sets a property on a chunk to control e.g. splitting behavior.
   * Skips any preceding comments or special chunks we did not expect.
   */
  setChunkProperty = (
    propertyName:
      | 'noSpace'
      | 'noBreak'
      | 'mustBreak'
      | 'specialSplit'
      | 'oneItem',
  ): void => {
    if (this.chunkList.length === 0) {
      return;
    }
    const chunk = this.lastInChunkList();
    this.setPropertyIfNonComment(chunk, propertyName);
  };

  /**
   * Like setChunkProperty, but for every chunk from startIdx up to (not including)
   * the current last one. Needed when the
   * chunks come from nested rules that the caller doesn't visit directly.
   */
  setChunkPropertyFrom = (
    startIdx: number,
    propertyName: 'noSpace' | 'noBreak',
  ): void => {
    for (let i = startIdx; i < this.chunkList.length - 1; i++) {
      const chunk = this.chunkList[i];
      this.setPropertyIfNonComment(chunk, propertyName);
    }
  };

  private setPropertyIfNonComment(
    chunk: Chunk | undefined,
    propertyName:
      | 'noSpace'
      | 'noBreak'
      | 'mustBreak'
      | 'specialSplit'
      | 'oneItem'
      | 'doubleBreak',
  ) {
    if (chunk && chunk.type !== 'COMMENT') {
      chunk[propertyName] = true;
    }
  }

  avoidSpaceBetween = (): void => {
    this.setChunkProperty('noSpace');
  };

  setSpecialSplitProperty = (): void => {
    this.setChunkProperty('specialSplit');
  };

  setOneItemProperty = (): void => {
    this.setChunkProperty('oneItem');
  };

  avoidBreakBetween = (): void => {
    this.setChunkProperty('noBreak');
  };

  // Keeps the given nodes on one line, including inside nested rules. Whether
  // to break after the last node is still decided by the surrounding groups.
  // Only use on terminals and short rules not likely to grow (e.g. normalForm).
  // If a nested rule needs its own formatting, give it a visitor instead:
  // noBreak set here overrides any breaks set inside it.
  _visitWithoutBreaks = (
    ...nodes: (ParserRuleContext | TerminalNode | null | undefined)[]
  ) => {
    const startIdx = this.chunkList.length;
    for (let i = 0; i < nodes.length; i++) {
      this._visit(nodes[i]);
    }
    this.setChunkPropertyFrom(startIdx, 'noBreak');
  };

  mustBreakBetween = () => {
    this.setChunkProperty('mustBreak');
  };

  doubleBreakBetween = (): void => {
    if (this.chunkList.length > 0) {
      this.lastInChunkList().doubleBreak = true;
    }
  };

  doubleBreakBetweenNonComment = (): void => {
    this.setPropertyIfNonComment(this.lastInChunkList(), 'doubleBreak');
  };

  getFirstNonCommentIdx = (): number => {
    let idx = this.chunkList.length - 1;
    while (idx >= 0 && this.chunkList[idx]?.type === 'COMMENT') {
      idx--;
    }
    return idx;
  };

  endGroup = (id: number | undefined) => {
    // TODO: v3 tech debt; it probably should not be possible for this to happen
    if (this.groupStack.length === 0 || this.groupStack.at(-1)!.id !== id) {
      return;
    }
    const idx = this.getFirstNonCommentIdx();
    const group = this.groupStack.pop()!;
    this.chunkList.at(idx)!.groupsEnding.push(group);
  };

  startGroup = (): number => {
    const newGroup: Group = {
      id: this.groupID,
      dbgText: '',
      size: 0,
    };
    this.pendingGroups.push(newGroup);
    this.groupStack.push(newGroup);
    this.groupID++;
    return newGroup.id;
  };

  _addIndentationModifier = (modifier: IndentationModifier) => {
    const idx = this.getFirstNonCommentIdx();
    const chunk = this.chunkList.at(idx)!;
    chunk.indentation.push(modifier);
  };

  addIndentation = () => {
    const indentId = this.indentId;
    this.indentId++;
    const modifier: IndentationModifier = {
      id: indentId,
      change: 1,
      isApplied: true,
    };
    this.indentStack.push(modifier);
    this._addIndentationModifier(modifier);
    return indentId;
  };

  removeIndentation = (id: number) => {
    if (this.indentStack.length === 0 || this.indentStack.at(-1)!.id !== id) {
      throw new Error(INTERNAL_FORMAT_ERROR_MESSAGE);
    }
    const lastModifier = this.indentStack.pop()!;
    const modifier: IndentationModifier = {
      ...lastModifier,
      change: -1,
    };
    // Adds reference of removeModifier to addModifier
    // This allows addModifier to tell removeModifier if it has been applied
    lastModifier.removeReference = modifier;
    this._addIndentationModifier(modifier);
  };

  getBottomChild = (
    ctx: ParserRuleContext | TerminalNode,
    side: 'before' | 'after',
  ): TerminalNode | undefined => {
    if (ctx instanceof TerminalNode) {
      return ctx;
    }
    // In case there were syntax errors (missing tokens) there might not be any children.
    if (ctx.getChildCount() === 0) {
      return undefined;
    }
    const idx = side === 'before' ? 0 : ctx.getChildCount() - 1;
    const child = ctx.getChild(idx);
    if (child instanceof TerminalNode) {
      return child;
    } else if (child instanceof ParserRuleContext) {
      return this.getBottomChild(child, side);
    }
    throw new Error('Internal formatting error in findBottomChild');
  };

  preserveExplicitNewlineAfter = (ctx: ParserRuleContext | TerminalNode) => {
    this.preserveExplicitNewline(ctx, 'after');
  };

  preserveExplicitNewlineBefore = (ctx: ParserRuleContext | TerminalNode) => {
    this.preserveExplicitNewline(ctx, 'before');
  };

  preserveExplicitNewline = (
    ctx: ParserRuleContext | TerminalNode,
    side: 'before' | 'after',
  ) => {
    const bottomChild = this.getBottomChild(ctx, side);
    // If the bottom child does not exist (missing due to syntax error) or is a MISSING token,
    // disregard preserving explicit newlines
    if (!bottomChild) {
      return;
    }
    const token = bottomChild.symbol;
    if (token.text?.startsWith(MISSING)) {
      return;
    }
    const hiddenTokens =
      side === 'before'
        ? this.tokenStream.getHiddenTokensToLeft(token.tokenIndex)
        : this.tokenStream.getHiddenTokensToRight(token.tokenIndex);
    const hiddenNewlines = hiddenTokens?.filter(
      (token) => token.text === '\n',
    ).length;
    const commentCount = hiddenTokens?.filter((token) =>
      isComment(token),
    ).length;
    // If there are comments, they take responsibility of the explicit newlines.
    if ((hiddenNewlines ?? 0) > 1 && commentCount === 0) {
      this.doubleBreakBetweenNonComment();
    }
  };

  // Comments are in the hidden channel, so grab them manually
  addCommentsBefore = (node: TerminalNode) => {
    const token = node.symbol;
    const hiddenTokens = this.tokenStream.getHiddenTokensToLeft(
      token.tokenIndex,
    );
    const commentTokens = (hiddenTokens || []).filter((token) =>
      isComment(token),
    );
    for (const commentToken of commentTokens) {
      const text = commentToken.text!.trim();
      // Comments before the first token always become chunks
      // (as opposed to the ones in addCommentsAfter)
      const chunk: CommentChunk = {
        type: 'COMMENT',
        text,
        groupsStarting: [],
        groupsEnding: [],
        indentation: [],
      };
      this.chunkList.push(chunk);
    }
  };

  addCommentsAfter = (node: TerminalNode) => {
    const token = node.symbol;
    const hiddenTokens = this.tokenStream.getHiddenTokensToRight(
      token.tokenIndex,
    );
    const nodeLine = node.symbol.line;
    let breakCount = 0;
    let includesComment = false;
    for (const hiddenToken of hiddenTokens || []) {
      if (hiddenToken.text === '\n') {
        breakCount++;
      }
      if (!isComment(hiddenToken)) {
        continue;
      }
      if (breakCount > 1) {
        this.doubleBreakBetween();
      }
      breakCount = 0;
      const commentToken = hiddenToken;
      includesComment = true;
      const text = commentToken.text!.trim();
      const commentLine = commentToken.line;
      // Inline comments (ones on the same line as, but after the node) get attached to the chunk.
      // They are then appended to the line that that chunk is put on later (see decisionsToFormatted)
      if (nodeLine === commentLine) {
        const previousChunk = this.lastInChunkList();
        previousChunk.comment = text;
      } else {
        // Comments on their own line become chunks in the chunkList however.
        const chunk: CommentChunk = {
          type: 'COMMENT',
          text,
          groupsStarting: [],
          groupsEnding: [],
          indentation: [],
        };
        this.mustBreakBetween();
        this.chunkList.push(chunk);
      }
    }
    // Account for the last comment having multiple newline after it, to remember explicit
    // newlines when we have e.g. [C, \n, \n]
    if (breakCount > 1 && includesComment) {
      this.doubleBreakBetween();
    }
  };

  /** Checks that `ctx` is non-nullable before calling `visit` */
  _visit = (ctx: ParserRuleContext | TerminalNode | null | undefined) => {
    if (ctx) {
      this.visit(ctx);
    }
  };

  private _collectErrorNodes(node: ParserRuleContext | TerminalNode): void {
    if (node instanceof TerminalNode) {
      if (node instanceof ErrorNode) {
        const tokenIdx = node.symbol.tokenIndex;
        if (tokenIdx >= 0) {
          this.errorNodesByIndex.set(tokenIdx, node);
        }
      }
    } else if (node instanceof ParserRuleContext) {
      for (const child of node.children ?? []) {
        this._collectErrorNodes(child as ParserRuleContext | TerminalNode);
      }
    }
  }

  _emitResidualErrorNodes = () => {
    for (const [tokenIdx, errorNode] of this.errorNodesByIndex) {
      if (tokenIdx > this.lastVisitedErrorNode) {
        this.visitErrorNode(errorNode);
      }
    }
  };

  /**
   * Emits any ErrorNodes that fall between the last visited token and the given
   * token index. These are tokens consumed by ANTLR error recovery that would
   * otherwise be silently dropped by explicit visitor methods.
   */
  _emitPrecedingErrorNodes = (upToTokenIdx: number) => {
    let emittedAny = false;
    for (const [tokenIdx, errorNode] of this.errorNodesByIndex) {
      if (tokenIdx > this.previousTokenIndex && tokenIdx < upToTokenIdx) {
        this.visitErrorNode(errorNode);
        emittedAny = true;
      }
    }
    // After emitting error nodes, capture any remaining gap tokens (whitespace
    // on the hidden channel, etc.) between the last emitted error node and the
    // upcoming terminal so they are not silently dropped.
    if (emittedAny && this.previousTokenIndex < upToTokenIdx - 1) {
      const trailingTokens = this.tokenStream
        .getTokens()
        .slice(this.previousTokenIndex + 1, upToTokenIdx);
      const trailingText = trailingTokens
        .map((t) => t.text)
        .join('')
        .replace(/\r\n/g, '\n');
      if (trailingText.length > 0) {
        const lastChunk = this.lastInChunkList();
        if (lastChunk && lastChunk.type === 'SYNTAX_ERROR') {
          lastChunk.text += trailingText;
        }
      }
    }
  };

  _visitTerminalRaw = (
    ctx: TerminalNode | null,
    options?: RawTerminalOptions,
  ) => {
    if (!ctx) {
      return;
    }
    if (ctx instanceof ErrorNode) {
      this.visit(ctx);
      return;
    }
    this.visitTerminalRaw(ctx, options);
  };

  // Error nodes are attached to the first token that the parser recognizes again.
  // So to restore all the syntactically incorrect parts, we keep track of the last valid
  // token, and grab everything between it and the error node
  visitErrorNode = (node: ErrorNode) => {
    // Skip missing tokens (tokenIndex = -1) and already-emitted nodes
    // (prevents double-emission when also reached via visitChildren).
    if (
      node.symbol.tokenIndex < 0 ||
      node.symbol.tokenIndex <= this.previousTokenIndex
    ) {
      return;
    }
    if (
      this.unParseableStart !== undefined &&
      node.symbol.tokenIndex >= this.unParseableStart
    ) {
      return;
    }
    const token = node.symbol;
    const errorTokenIndex = token.tokenIndex;

    let gapText = '';
    if (this.previousTokenIndex < errorTokenIndex - 1) {
      const skippedTokens = this.tokenStream
        .getTokens()
        .slice(this.previousTokenIndex + 1, errorTokenIndex);
      // Normalize \r\n to \n so the layout engine (which uses \n) works
      // consistently across platforms.
      gapText = skippedTokens
        .map((t) => t.text)
        .join('')
        .replace(/\r\n/g, '\n');
    }

    const errorText = token.text?.startsWith(MISSING) ? '' : token.text;
    const combinedText = gapText + errorText;

    this.previousTokenIndex = errorTokenIndex;

    const chunk: SyntaxErrorChunk = {
      type: 'SYNTAX_ERROR',
      text: combinedText,
      groupsStarting: this.pendingGroups,
      groupsEnding: [],
      indentation: [],
    };
    this.pendingGroups = [];

    this.chunkList.push(chunk);
    this.lastVisitedErrorNode = errorTokenIndex;
  };

  visitConsoleCommand = (ctx: ConsoleCommandContext) => {
    this.breakLine();
    this._visitTerminalRaw(ctx.COLON(), { dontConcatenate: true });
    this.avoidSpaceBetween();
    this.avoidBreakBetween();
    this._visit(ctx.clearCmd());
    this._visit(ctx.historyCmd());
    this._visit(ctx.useCmd());
    this._visit(ctx.paramsCmd());
    this._visit(ctx.serverCmd());
    this._visit(ctx.connectCmd());
    this._visit(ctx.disconnectCmd());
    this._visit(ctx.welcomeCmd());
    this._visit(ctx.sysInfoCmd());
    this._visit(ctx.styleCmd());
    this._visit(ctx.playCmd());
    this._visit(ctx.accessModeCmd());
    this._visit(ctx.helpCmd());
    this._visit(ctx.autoCmd());
  };

  visitLambda = (ctx: LambdaContext) => {
    this._visit(ctx.parameterName());
    this._visit(ctx.EQ());
    this.avoidSpaceBetween();
    this.avoidBreakBetween();
    this._visit(ctx.GT());
    this._visit(ctx.expression());
  };

  visitStatementsOrCommands = (ctx: StatementsOrCommandsContext) => {
    const n = ctx.statementOrCommand().length;
    for (let i = 0; i < n; i++) {
      this._visit(ctx.statementOrCommand(i));
      if (i < n - 1 || ctx.SEMICOLON(i)) {
        if (this.lastInChunkList().text === '\n') {
          this.chunkList.pop();
        }
        this._visit(ctx.SEMICOLON(i));
        this.preserveExplicitNewlineAfter(ctx.SEMICOLON(i)!);
      }
    }
  };

  visitCommand = (ctx: CommandContext) => {
    this.breakLine();
    this.visitChildren(ctx);
    this.preserveExplicitNewlineAfter(ctx);
  };

  _visitCommandIfNotExists = (
    ctx:
      | CreateConstraintContext
      | CreateIndex_Context
      | CreateFulltextIndexContext
      | CreateVectorIndexContext
      | CreateAuthRuleContext
      | CreateSecretContext
      | CreateVirtualGraphDatabaseContext,
  ) => {
    const ifToken = ctx.IF();
    if (ifToken) {
      this.avoidBreakBetween();
      this.visit(ifToken);
      this.avoidBreakBetween();
      this._visit(ctx.NOT());
      this.avoidBreakBetween();
      this._visit(ctx.EXISTS());
    }
  };

  visitShowCommandYield = (ctx: ShowCommandYieldContext) => {
    const yieldClause = ctx.yieldClause();
    if (yieldClause) {
      this.breakLine();
      this.visit(yieldClause);
      const returnClause = ctx.returnClause();
      if (returnClause) {
        this.breakLine();
        this.visit(returnClause);
      }
    } else {
      this._visit(ctx.whereClause());
    }
  };

  visitShowCommandYieldWhere = (ctx: ShowCommandYieldWhereContext) => {
    const yieldClause = ctx.yieldClause();
    if (yieldClause) {
      this.breakLine();
      this.visit(yieldClause);
    } else {
      this._visit(ctx.whereClause());
    }
  };

  visitCreateCommand = (ctx: CreateCommandContext) => {
    this.visit(ctx.CREATE());
    this.avoidBreakBetween();
    const orToken = ctx.OR();
    if (orToken) {
      this.visit(orToken);
      this.avoidBreakBetween();
      this._visit(ctx.REPLACE());
      this.avoidBreakBetween();
    }
    this._visit(ctx.createAlias());
    this._visit(ctx.createCompositeDatabase());
    this._visit(ctx.createConstraint());
    this._visit(ctx.createDatabase());
    this._visit(ctx.createReplicaDatabase());
    this._visit(ctx.createVirtualGraphDatabase());
    this._visit(ctx.createIndex());
    this._visit(ctx.createRole());
    this._visit(ctx.createUser());
    this._visit(ctx.createAuthRule());
    this._visit(ctx.createSecret());
  };

  visitCreateDatabase = (ctx: CreateDatabaseContext) => {
    this.visit(ctx.DATABASE());
    this.visit(ctx.symbolicAliasNameOrParameter());
    this._visit(ctx.IF());
    this._visit(ctx.NOT());
    this._visit(ctx.EXISTS());
    this.breakLine();
    const defaultLanguage = ctx.defaultLanguageSpecification();
    if (defaultLanguage) {
      this._visit(ctx.SET());
      this.visit(defaultLanguage);
      this.breakLine();
    }
    if (ctx.topology()) {
      this._visit(ctx.topology());
      this.breakLine();
    } else if (ctx.shards()) {
      this._visit(ctx.shards());
      this.breakLine();
    }
    const commandOptions = ctx.commandOptions();
    if (commandOptions) {
      this.visit(commandOptions);
      this.breakLine();
    }
    this._visit(ctx.waitClause());
  };

  visitCreateAlias = (ctx: CreateAliasContext) => {
    this.visit(ctx.ALIAS());
    this.visit(ctx.aliasName());
    this._visit(ctx.IF());
    this._visit(ctx.NOT());
    this._visit(ctx.EXISTS());
    this.breakLine();
    this.visit(ctx.FOR());
    this.visit(ctx.DATABASE());
    this.visit(ctx.aliasTargetName());
    const mapOrParameters = ctx.mapOrParameter();
    if (ctx.AT()) {
      this.breakLine();
      this._visit(ctx.AT());
      this._visit(ctx.stringOrParameter());
      this._visit(ctx.remoteTargetConnectionCredentials());
      if (ctx.DRIVER()) {
        this._visit(ctx.DRIVER());
        this._visit(mapOrParameters[0]);
      }
      this._visit(ctx.defaultLanguageSpecification());
    }
    const propertiesToken = ctx.PROPERTIES();
    if (propertiesToken && mapOrParameters.length >= 1) {
      this.breakLine();
      this.visit(propertiesToken);
      this._visit(mapOrParameters.at(-1));
    }
  };

  visitCreateConstraint = (ctx: CreateConstraintContext) => {
    this.visit(ctx.CONSTRAINT());
    this._visit(ctx.commandNameExpression());
    this._visitCommandIfNotExists(ctx);
    this.breakLine();
    this.visit(ctx.FOR());
    this.avoidBreakBetween();
    this._visit(ctx.commandNodePattern());
    this._visit(ctx.commandRelPattern());
    this.visit(ctx.constraintType());
    this._visit(ctx.commandOptions());
  };

  visitCreateSecret = (ctx: CreateSecretContext) => {
    this._visit(ctx.SECRET());
    this._visit(ctx.commandNameExpression());
    this._visitCommandIfNotExists(ctx);
    this.breakLine();
    this._visitWithoutBreaks(ctx.OF(), ctx.TYPE());
    this._visit(ctx.symbolicNameString());
    for (let i = 0; i < ctx.secretSetClause().length; i++) {
      this.breakLine();
      this._visit(ctx.secretSetClause(i));
    }
    this.breakLine();
  };

  visitCreateVirtualGraphDatabase = (
    ctx: CreateVirtualGraphDatabaseContext,
  ) => {
    this._visitWithoutBreaks(ctx.VIRTUAL(), ctx.GRAPH(), ctx.DATABASE());
    this._visit(ctx.symbolicAliasNameOrParameter());
    this._visitCommandIfNotExists(ctx);
    this.breakLine();
    const specificationGrp = this.startGroup();
    this._visit(ctx.virtualGraphSpecification());
    this.endGroup(specificationGrp);
    this.breakLine();
    if (ctx.defaultLanguageSpecification()) {
      this._visit(ctx.SET());
      this._visit(ctx.defaultLanguageSpecification());
      this.breakLine();
    }
    if (ctx.commandOptions()) {
      this._visit(ctx.commandOptions());
      this.breakLine();
    }
    if (ctx.waitClause()) {
      this._visit(ctx.waitClause());
      this.breakLine();
    }
  };

  visitVirtualGraphSpecification = (ctx: VirtualGraphSpecificationContext) => {
    const dataSourceGrp = this.startGroup();
    this._visit(ctx.setVirtualGraphDatasource());
    this.endGroup(dataSourceGrp);
    this.breakLine();
    const secretGrp = this.startGroup();
    this._visit(ctx.setVirtualGraphSecret());
    this.endGroup(secretGrp);
    this.breakLine();
    const mappingGrp = this.startGroup();
    this._visit(ctx.setVirtualGraphMapping());
    this.endGroup(mappingGrp);
    this.breakLine();
  };

  visitNodeTableList = (ctx: NodeTableListContext) => {
    this._visitParenthesizedList(
      ctx.LPAREN(),
      ctx.nodeTable(),
      ctx.COMMA(),
      ctx.RPAREN(),
    );
  };

  visitEdgeTableList = (ctx: EdgeTableListContext) => {
    this._visitParenthesizedList(
      ctx.LPAREN(),
      ctx.edgeTable(),
      ctx.COMMA(),
      ctx.RPAREN(),
    );
  };

  visitQualifiedTableName = (ctx: QualifiedTableNameContext) => {
    let i = 0;
    while (i < ctx.symbolicNameString().length - 1) {
      this._visit(ctx.symbolicNameString(i));
      this.avoidSpaceBetween();
      this.avoidBreakBetween();
      this._visit(ctx.DOT(i));
      this.avoidSpaceBetween();
      this.avoidBreakBetween();
      i++;
    }
    this._visit(ctx.symbolicNameString(i));
  };

  visitNodeTable = (ctx: NodeTableContext) => {
    const nameGrp = this.startGroup();
    this._visit(ctx.qualifiedTableName());
    this._visit(ctx.AS());
    this._visit(ctx.symbolicNameString());
    this.endGroup(nameGrp);
    const tableIndent = this.addIndentation();
    if (ctx.tableKey()) {
      const tableGrp = this.startGroup();
      this._visit(ctx.tableKey());
      this.endGroup(tableGrp);
    }
    if (ctx.labelAndPropertiesList() || ctx.tableProperties()) {
      const propGrp = this.startGroup();
      this._visit(ctx.labelAndPropertiesList());
      this._visit(ctx.tableProperties());
      this.endGroup(propGrp);
    }
    this.removeIndentation(tableIndent);
  };

  visitEdgeTable = (ctx: EdgeTableContext) => {
    const nameGrp = this.startGroup();
    this._visit(ctx.qualifiedTableName());
    this._visit(ctx.AS());
    this._visit(ctx.symbolicNameString());
    this.endGroup(nameGrp);
    const tableIndent = this.addIndentation();
    if (ctx.tableKey()) {
      const tableGrp = this.startGroup();
      this._visit(ctx.tableKey());
      this.endGroup(tableGrp);
    }
    const sourceGrp = this.startGroup();
    this._visit(ctx.sourceKey());
    this.endGroup(sourceGrp);
    const destinationGrp = this.startGroup();
    this._visit(ctx.destinationKey());
    this.endGroup(destinationGrp);
    if (ctx.labelAndPropertiesList() || ctx.tableProperties()) {
      const propGrp = this.startGroup();
      this._visit(ctx.labelAndPropertiesList());
      this._visit(ctx.tableProperties());
      this.endGroup(propGrp);
    }
    this.removeIndentation(tableIndent);
  };

  visitEdgeTables = (ctx: EdgeTablesContext) => {
    this._visit(ctx.edgeSynonym());
    this.avoidBreakBetween();
    this._visit(ctx.TABLES());
    this.avoidBreakBetween();
    this._visit(ctx.edgeTableList());
  };

  visitNodeTables = (ctx: NodeTablesContext) => {
    this._visit(ctx.nodeSynonym());
    this.avoidBreakBetween();
    this._visit(ctx.TABLES());
    this.avoidBreakBetween();
    this._visit(ctx.nodeTableList());
  };

  // Keeps the { on the same line as the keyword when the map is split, like OPTIONS
  _visitKeywordAndMap = (
    keyword: TerminalNode,
    mapOrParameter: MapOrParameterContext,
  ) => {
    this._visit(keyword);
    this.setOneItemProperty();
    const mapIndent = this.addIndentation();
    this._visit(mapOrParameter);
    this.removeIndentation(mapIndent);
  };

  _visitSetPrefixed = (set: TerminalNode | null, rest: ParserRuleContext) => {
    if (set) {
      this._visit(set);
      this.avoidBreakBetween();
    }
    this._visit(rest);
  };

  visitSetVirtualGraphDatasource = (ctx: SetVirtualGraphDatasourceContext) => {
    this._visitSetPrefixed(ctx.SET(), ctx.virtualGraphDatasource());
  };

  visitSetVirtualGraphSecret = (ctx: SetVirtualGraphSecretContext) => {
    this._visitSetPrefixed(ctx.SET(), ctx.virtualGraphSecret());
  };

  visitSetVirtualGraphMapping = (ctx: SetVirtualGraphMappingContext) => {
    this._visitSetPrefixed(ctx.SET(), ctx.virtualGraphMapping());
  };

  visitVirtualGraphDatasource = (ctx: VirtualGraphDatasourceContext) => {
    this._visitKeywordAndMap(ctx.DATASOURCE(), ctx.mapOrParameter());
  };

  visitVirtualGraphMapping = (ctx: VirtualGraphMappingContext) => {
    const mapOrParam = ctx.mapOrParameter();
    if (mapOrParam) {
      this._visitKeywordAndMap(ctx.MAPPING(), mapOrParam);
    } else {
      this._visit(ctx.MAPPING());
      this._visit(ctx.propertyTables());
    }
  };

  // Formats (a, b, c) like a list literal: one item per line if it doesn't fit
  _visitParenthesizedList = (
    lparen: TerminalNode,
    items: ParserRuleContext[],
    commas: TerminalNode[],
    rparen: TerminalNode,
  ) => {
    const listGrp = this.startGroup();
    this._visit(lparen);
    const listIndent = this.addIndentation();
    for (let i = 0; i < items.length; i++) {
      const itemGrp = this.startGroup();
      this._visit(items[i]);
      if (i < items.length - 1) {
        this._visit(commas[i]);
      }
      this.endGroup(itemGrp);
    }
    this.avoidSpaceBetween();
    this.removeIndentation(listIndent);
    this._visitTerminalRaw(rparen, {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this.endGroup(listGrp);
  };

  visitColumnNameList = (ctx: ColumnNameListContext) => {
    this._visitParenthesizedList(
      ctx.LPAREN(),
      ctx.columnName(),
      ctx.COMMA(),
      ctx.RPAREN(),
    );
  };

  // SOURCE KEY (a) REFERENCES table (b), breaking before REFERENCES if needed
  _visitForeignKey = (
    keywords: TerminalNode[],
    keyColumns: ColumnNameListContext | null,
    references: TerminalNode,
    table: TableReferenceContext | null,
    referencedColumns: ColumnNameListContext | null,
  ) => {
    this._visitWithoutBreaks(...keywords);
    this.avoidBreakBetween();
    this._visit(keyColumns);
    const referencesIndent = this.addIndentation();
    const referencesGrp = this.startGroup();
    this._visitWithoutBreaks(references, table);
    if (referencedColumns) {
      this.avoidBreakBetween();
      this._visit(referencedColumns);
    }
    this.endGroup(referencesGrp);
    this.removeIndentation(referencesIndent);
  };

  visitSourceKey = (ctx: SourceKeyContext) => {
    this._visitForeignKey(
      [ctx.SOURCE(), ctx.KEY()],
      ctx.columnNameList(0),
      ctx.REFERENCES(),
      ctx.tableReference(),
      ctx.columnNameList(1),
    );
  };

  visitDestinationKey = (ctx: DestinationKeyContext) => {
    this._visitForeignKey(
      [ctx.DESTINATION(), ctx.KEY()],
      ctx.columnNameList(0),
      ctx.REFERENCES(),
      ctx.tableReference(),
      ctx.columnNameList(1),
    );
  };

  visitTableKey = (ctx: TableKeyContext) => {
    this._visit(ctx.KEY());
    this.avoidBreakBetween();
    this._visit(ctx.columnNameList());
  };

  visitLabelAndPropertiesList = (ctx: LabelAndPropertiesListContext) => {
    for (let i = 0; i < ctx.labelAndProperties().length; i++) {
      const labelGrp = this.startGroup();
      this._visit(ctx.labelAndProperties(i));
      this.endGroup(labelGrp);
    }
  };

  visitLabelAndProperties = (ctx: LabelAndPropertiesContext) => {
    this._visit(ctx.tableLabel());
    const propertiesIndent = this.addIndentation();
    this._visit(ctx.tableProperties());
    this.removeIndentation(propertiesIndent);
  };

  visitTableLabel = (ctx: TableLabelContext) => {
    this._visitWithoutBreaks(
      ctx.DEFAULT(),
      ctx.LABEL(),
      ctx.symbolicNameString(),
    );
  };

  visitTableProperties = (ctx: TablePropertiesContext) => {
    if (ctx.NO()) {
      this._visitWithoutBreaks(ctx.NO(), ctx.PROPERTIES());
    } else {
      this.visitChildren(ctx);
    }
  };

  visitPropertiesAre = (ctx: PropertiesAreContext) => {
    this._visitWithoutBreaks(
      ctx.PROPERTIES(),
      ctx.ARE(),
      ctx.ALL(),
      ctx.COLUMNS(),
      ctx.EXCEPT(),
    );
    if (ctx.columnNameList()) {
      this.avoidBreakBetween();
      this._visit(ctx.columnNameList());
    }
  };

  visitDerivedPropertyList = (ctx: DerivedPropertyListContext) => {
    this._visit(ctx.PROPERTIES());
    this.avoidBreakBetween();
    this._visitParenthesizedList(
      ctx.LPAREN(),
      ctx.derivedProperty(),
      ctx.COMMA(),
      ctx.RPAREN(),
    );
  };

  visitDerivedProperty = (ctx: DerivedPropertyContext) => {
    this._visitWithoutBreaks(
      ctx.columnName(),
      ctx.AS(),
      ctx.symbolicNameString(),
    );
  };

  visitConstraintTyped = (ctx: ConstraintTypedContext) => {
    this.breakLine();
    this.visitChildren(ctx);
  };

  visitConstraintIsUnique = (ctx: ConstraintIsUniqueContext) => {
    this.breakLine();
    this.visitChildren(ctx);
  };

  visitConstraintKey = (ctx: ConstraintKeyContext) => {
    this.breakLine();
    this.visitChildren(ctx);
  };
  visitConstraintIsNotNull = (ctx: ConstraintIsNotNullContext) => {
    this.breakLine();
    this.visitChildren(ctx);
  };

  visitCreateIndex_ = (ctx: CreateIndex_Context) => {
    this._visit(ctx.commandNameExpression());
    this._visitCommandIfNotExists(ctx);
    this.breakLine();
    this.visit(ctx.FOR());
    this._visit(ctx.commandNodePattern());
    this._visit(ctx.commandRelPattern());
    this.breakLine();
    this.visit(ctx.ON());
    this.visit(ctx.propertyList());
    this._visit(ctx.commandOptions());
  };

  visitCreateFulltextIndex = (ctx: CreateFulltextIndexContext) => {
    this._visit(ctx.commandNameExpression());
    this._visitCommandIfNotExists(ctx);
    this.breakLine();
    this.visit(ctx.FOR());
    this._visit(ctx.multiLabelNodePattern());
    this._visit(ctx.multiRelTypeRelPattern());
    this.breakLine();
    this.visit(ctx.ON());
    this.visit(ctx.EACH());
    this.avoidBreakBetween();
    this.visit(ctx.LBRACKET());
    this.visit(ctx.enclosedPropertyList());
    this.visit(ctx.RBRACKET());
    this._visit(ctx.commandOptions());
  };

  visitCreateVectorIndex = (ctx: CreateVectorIndexContext) => {
    this._visit(ctx.commandNameExpression());
    this._visitCommandIfNotExists(ctx);
    this.breakLine();
    this.visit(ctx.FOR());
    this._visit(ctx.multiLabelNodePattern());
    this._visit(ctx.multiRelTypeRelPattern());
    this.breakLine();
    this.visit(ctx.ON());
    this.visit(ctx.propertyList());
    this._visit(ctx.withProperties());
    this._visit(ctx.commandOptions());
  };

  visitWithProperties = (ctx: WithPropertiesContext) => {
    this.breakLine();
    this.visit(ctx.WITH());
    this.avoidBreakBetween();
    this._visit(ctx.LBRACKET());
    this._visit(ctx.enclosedPropertyList());
    this._visit(ctx.RBRACKET());
  };

  visitCreateAuthRule = (ctx: CreateAuthRuleContext) => {
    this.visit(ctx.AUTH());
    this.avoidBreakBetween();
    this.visit(ctx.RULE());
    this._visit(ctx.commandNameExpression());
    this._visitCommandIfNotExists(ctx);
    for (const clause of ctx.authRuleSetClause()) {
      this._visit(clause);
    }
  };

  visitAlterAuthRule = (ctx: AlterAuthRuleContext) => {
    this.visit(ctx.AUTH());
    this.avoidBreakBetween();
    this.visit(ctx.RULE());
    this._visit(ctx.commandNameExpression());
    const ifToken = ctx.IF();
    if (ifToken) {
      this.avoidBreakBetween();
      this.visit(ifToken);
      this.avoidBreakBetween();
      this._visit(ctx.EXISTS());
    }
    for (const clause of ctx.authRuleSetClause()) {
      this._visit(clause);
    }
  };

  visitAuthRuleSetClause = (ctx: AuthRuleSetClauseContext) => {
    this.breakLine();
    const setClauseIndent = this.addIndentation();
    this.visitChildren(ctx);
    this.removeIndentation(setClauseIndent);
  };

  visitAlterCommand = (ctx: AlterCommandContext) => {
    this.visit(ctx.ALTER());
    this.avoidBreakBetween();
    this._visit(ctx.alterAlias());
    this._visit(ctx.alterCurrentUser());
    this._visit(ctx.alterCurrentGraphType());
    this._visit(ctx.alterDatabase());
    this._visit(ctx.alterUser());
    this._visit(ctx.alterUsers());
    this._visit(ctx.alterServer());
    this._visit(ctx.alterAuthRule());
  };

  visitAlterCurrentGraphType = (ctx: AlterCurrentGraphTypeContext) => {
    this.visit(ctx.CURRENT());
    this.avoidBreakBetween();
    this.visit(ctx.GRAPH());
    this.avoidBreakBetween();
    this.visit(ctx.TYPE());
    this._visit(ctx.SET());
    this._visit(ctx.ADD());
    this._visit(ctx.ALTER());
    this._visit(ctx.DROP());
    this._visit(ctx.graphTypeSpecification());
    this._visit(ctx.graphTypeDropSpecification());
  };

  visitGraphTypeSpecification = (ctx: GraphTypeSpecificationContext) => {
    this._visit(ctx.LCURLY());
    if (ctx.graphTypeSpecificationBody()) {
      const bodyIndent = this.addIndentation();
      this.breakLine();
      this._visit(ctx.graphTypeSpecificationBody());
      this.removeIndentation(bodyIndent);
      this.breakLine();
    }
    this._visit(ctx.RCURLY());
  };

  visitNodeTypeSpecification = (ctx: NodeTypeSpecificationContext) => {
    this._visit(ctx.LPAREN());
    this._visit(ctx.variable());
    this.avoidSpaceBetween();
    this._visit(ctx.identifyingLabel());
    this._visit(ctx.impliedLabelSet());
    this._visit(ctx.propertyTypeList());
    this._visit(ctx.RPAREN());
    this._visit(ctx.nodeTypeInlineConstraintList());
  };

  visitEdgeTypeSpecification = (ctx: EdgeTypeSpecificationContext) => {
    this._visit(ctx.nodeTypeReference(0));
    this.avoidSpaceBetween();
    this._visit(ctx.arcTypePointingRight());
    this.avoidSpaceBetween();
    this._visit(ctx.nodeTypeReference(1));
    this._visit(ctx.edgeTypeInlineConstraintList());
  };

  visitNodeTypeInSituReference = (ctx: NodeTypeInSituReferenceContext) => {
    this._visit(ctx.LPAREN());
    this._visit(ctx.variable());
    this.avoidSpaceBetween();
    this._visit(ctx.labelType());
    this._visit(ctx.implies());
    this._visit(ctx.RPAREN());
  };

  visitArcTypePointingRight = (ctx: ArcTypePointingRightContext) => {
    this._visit(ctx.arrowLine(0));
    this.avoidSpaceBetween();
    this._visit(ctx.LBRACKET());
    this._visit(ctx.variable());
    this.avoidSpaceBetween();
    this._visit(ctx.identifyingRelationship());
    this._visit(ctx.propertyTypeList());
    this._visit(ctx.RBRACKET());
    this.avoidSpaceBetween();
    this._visit(ctx.arrowLine(1));
    this.avoidSpaceBetween();
    this._visit(ctx.rightArrow());
  };

  visitPropertyTypeList = (ctx: PropertyTypeListContext) => {
    if (!ctx.children) return;
    this._visit(ctx.LCURLY());
    this.avoidSpaceBetween();
    for (let i = 1; i < ctx.children.length - 1; i++) {
      const child = ctx.children[i];
      if (child instanceof PropertyTypeContext) {
        this._visit(child);
      } else if (child instanceof TerminalNode) {
        this.visitTerminal(child);
      }
    }
    this.avoidSpaceBetween();
    this._visit(ctx.RCURLY());
  };

  visitLabelType = (ctx: LabelTypeContext) => {
    this._visitTerminalRaw(ctx.COLON(), {
      dontConcatenate: true,
    });
    this.avoidSpaceBetween();
    this._visit(ctx.symbolicNameString());
  };

  visitImplies = (ctx: ImpliesContext) => {
    if (ctx.EQ()) {
      this._visit(ctx.EQ());
      this.avoidSpaceBetween();
      this.avoidBreakBetween();

      const rightArrow = ctx.rightArrow();
      if (rightArrow) {
        this.visitTerminalRightArrow(rightArrow);
      }
    } else {
      this._visit(ctx.IMPLIES());
    }
  };

  //To avoid concatenating ">:" in cases like ":Pet => :Resident"
  visitTerminalRightArrow = (ctx: RightArrowContext) => {
    this._visitTerminalRaw(ctx.GT(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this._visitTerminalRaw(ctx.ARROW_RIGHT_HEAD(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
  };

  visitGraphTypeSpecificationBody = (
    ctx: GraphTypeSpecificationBodyContext,
  ) => {
    if (!ctx.children) {
      return;
    }
    for (const c of ctx.children) {
      if (c instanceof GraphTypeElementContext) {
        this._visit(c);
      } else if (c instanceof TerminalNode) {
        this.visitTerminal(c);
        this.breakLine();
      }
    }
  };

  visitImpliedLabelSet = (ctx: ImpliedLabelSetContext) => {
    this._visit(ctx.labelType());
    for (let i = 0; i < ctx.AMPERSAND().length; i++) {
      this.avoidSpaceBetween();
      this._visit(ctx.AMPERSAND(i));
      this.avoidSpaceBetween();
      this._visit(ctx.symbolicNameString(i));
    }
  };

  visitCommandOptions = (ctx: CommandOptionsContext) => {
    this.breakLine();
    const optionsGrp = this.startGroup();
    this.visit(ctx.OPTIONS());
    this.setOneItemProperty();
    const optionIndent = this.addIndentation();
    this.visit(ctx.mapOrParameter());
    this.removeIndentation(optionIndent);
    this.endGroup(optionsGrp);
  };

  visitMultiLabelNodePattern = (ctx: MultiLabelNodePatternContext) => {
    this.visit(ctx.LPAREN());
    this.visit(ctx.variable());
    this.avoidSpaceBetween();
    this.visit(ctx.COLON());
    this.avoidSpaceBetween();
    const n = ctx.symbolicNameString().length;
    for (let i = 0; i < n; i++) {
      this._visit(ctx.symbolicNameString(i));
      if (i < n - 1) {
        this.avoidSpaceBetween();
        this._visit(ctx.BAR(i));
        this.avoidSpaceBetween();
      }
    }
    this.visit(ctx.RPAREN());
  };

  visitCommandNodePattern = (ctx: CommandNodePatternContext) => {
    this.visit(ctx.LPAREN());
    this.visit(ctx.variable());
    this.avoidSpaceBetween();
    this.visit(ctx.labelType());
    this.concatenate();
    this.visit(ctx.RPAREN());
  };

  visitCommandRelPattern = (ctx: CommandRelPatternContext) => {
    this._visit(ctx.LPAREN(0));
    this._visit(ctx.RPAREN(0));
    const leftArrow = ctx.leftArrow();
    if (leftArrow) {
      this.visit(leftArrow);
      this.concatenate();
    }
    this._visit(ctx.arrowLine(0));
    this.concatenate();
    this.avoidSpaceBetween();
    this.visit(ctx.LBRACKET());
    this.avoidSpaceBetween();
    this.avoidBreakBetween();
    this.visit(ctx.variable());
    this.avoidSpaceBetween();
    this.visit(ctx.relType());
    this.visit(ctx.RBRACKET());
    this._visit(ctx.arrowLine(1));
    this.concatenate();
    const rightArrow = ctx.rightArrow();
    if (rightArrow) {
      this.visit(rightArrow);
      this.concatenate();
    }
    this.avoidSpaceBetween();
    this._visit(ctx.LPAREN(1));
    this._visit(ctx.RPAREN(1));
  };

  visitRelType = (ctx: RelTypeContext) => {
    this.visit(ctx.COLON());
    this.avoidSpaceBetween();
    this.visit(ctx.symbolicNameString());
  };

  visitWhen = (ctx: WhenContext) => {
    for (const branch of ctx.whenBranch()) {
      this.breakLine();
      this._visit(branch);
    }
    this.breakLine();
    this._visit(ctx.elseBranch());
  };

  visitWhenBranch = (ctx: WhenBranchContext) => {
    const whenGrp = this.startGroup();
    this._visit(ctx.WHEN());
    const whenIndent = this.addIndentation();
    this._visit(ctx.expression());
    this._visit(ctx.THEN());
    this.endGroup(whenGrp);
    this._visit(ctx.singleQuery());
    this.removeIndentation(whenIndent);
  };

  visitElseBranch = (ctx: ElseBranchContext) => {
    this._visit(ctx.ELSE());
    const elseIndent = this.addIndentation();
    this._visit(ctx.singleQuery());
    this.removeIndentation(elseIndent);
  };

  // Handled separately because clauses should start on new lines, see
  // https://neo4j.com/docs/cypher-manual/current/styleguide/#cypher-styleguide-indentation-and-line-breaks
  visitClause = (ctx: ClauseContext) => {
    this.breakLine();
    this.visitChildren(ctx);
    this.preserveExplicitNewlineAfter(ctx);
  };

  visitAnnotation = (ctx: AnnotationContext) => {
    const annotationGroup = this.startGroup();
    this._visit(ctx.COMMERCIAL_AT());
    this.avoidSpaceBetween();
    this.avoidBreakBetween();
    this._visit(ctx.symbolicNameString());
    this.avoidSpaceBetween();
    this.avoidBreakBetween();
    this._visit(ctx.LPAREN());
    const argsIndent = this.addIndentation();
    this.avoidSpaceBetween();
    this._visit(ctx.annotationParameters());
    this.avoidSpaceBetween();
    this.removeIndentation(argsIndent);
    this._visitTerminalRaw(ctx.RPAREN(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this.endGroup(annotationGroup);
  };

  visitAnnotationParameters = (ctx: AnnotationParametersContext) => {
    const parameters = ctx.annotationParameter();
    for (let i = 0; i < parameters.length; i++) {
      const parameterGroup = this.startGroup();
      this._visit(parameters[i]);
      this._visit(ctx.COMMA(i));
      this.endGroup(parameterGroup);
    }
  };

  visitAnnotationParameterLiteral = (
    ctx: AnnotationParameterLiteralContext,
  ) => {
    this._visit(ctx.stringLiteral());
    this._visit(ctx.numberLiteral());
    this._visit(ctx.map());
    this._visit(ctx.listLiteral());
    this._visitTerminalRaw(ctx.TRUE(), {
      lowerCase: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this._visitTerminalRaw(ctx.FALSE(), {
      lowerCase: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this._visitTerminalRaw(ctx.MINUS());
    this._visit(ctx.INF());
    this._visit(ctx.INFINITY());
    this._visit(ctx.NAN());
  };

  visitForListClause = (ctx: ForListClauseContext) => {
    const forListGroup = this.startGroup();
    this.visitChildren(ctx);
    this.endGroup(forListGroup);
  };

  visitUseClause = (ctx: UseClauseContext) => {
    const useGrp = this.startGroup();
    this._visit(ctx.USE());
    const useIndent = this.addIndentation();
    this._visit(ctx.GRAPH());
    this._visit(ctx.graphReference());
    this.removeIndentation(useIndent);
    this.endGroup(useGrp);
  };

  visitWithClause = (ctx: WithClauseContext) => {
    const withGrp = this.startGroup();
    this._visit(ctx.WITH());
    this._visitReturnBodyReturnItems(ctx.returnBody());
    this.endGroup(withGrp);
    this._visitReturnBodyNotItems(ctx.returnBody());
    this._visit(ctx.whereClause());
  };

  visitMatchClause = (ctx: MatchClauseContext) => {
    const matchClauseGrp = this.startGroup();
    this._visit(ctx.OPTIONAL());
    if (ctx.OPTIONAL()) {
      this.avoidBreakBetween();
    }
    this._visit(ctx.MATCH());
    const matchIndent = this.addIndentation();
    const patternListGrp = this.startGroup();
    this._visit(ctx.matchMode());
    this._visit(ctx.patternList());
    this.endGroup(patternListGrp);
    this.endGroup(matchClauseGrp);
    this.removeIndentation(matchIndent);
    this.breakLine();
    for (const hint of ctx.hint()) {
      this._visit(hint);
      this.breakLine();
    }
    this._visit(ctx.whereClause());
    const searchClause = ctx.searchClause();
    if (searchClause) {
      this.breakLine();
      const searchIndent = this.addIndentation();
      this.visit(searchClause);
      this.removeIndentation(searchIndent);
    }
  };

  visitHint = (ctx: HintContext) => {
    this._visit(ctx.USING());
    if (ctx.INDEX()) {
      this._visit(ctx.TEXT());
      this._visit(ctx.RANGE());
      this._visit(ctx.POINT());
      this._visit(ctx.INDEX());
      this._visit(ctx.SEEK());
      this._visit(ctx.variable());
      this._visit(ctx.labelOrRelType());
      this.avoidSpaceBetween();
      this._visit(ctx.LPAREN());
      this._visit(ctx.nonEmptyNameList());
      this._visit(ctx.RPAREN());
    } else if (ctx.JOIN()) {
      this._visit(ctx.JOIN());
      this._visit(ctx.ON());
      this._visit(ctx.nonEmptyNameList());
    } else if (ctx.SCAN()) {
      this._visit(ctx.SCAN());
      this._visit(ctx.variable());
      this._visit(ctx.labelOrRelType());
    } else if (ctx.EXPAND()) {
      this._visit(ctx.EXPAND());
      this._visit(ctx.expandHintStep(0));
      for (let i = 1; i < ctx.expandHintStep().length; i++) {
        this._visit(ctx.COMMA(i - 1));
        this._visit(ctx.expandHintStep(i));
      }
    }
  };

  visitLabelOrRelType = (ctx: LabelOrRelTypeContext) => {
    this._visit(ctx.COLON());
    this.avoidSpaceBetween();
    this._visit(ctx.symbolicNameString());
  };

  visitSearchClause = (ctx: SearchClauseContext) => {
    this._visit(ctx.SEARCH());
    this._visit(ctx.variable());
    this._visit(ctx.IN());
    this.avoidBreakBetween();
    this._visit(ctx.LPAREN());
    const innerIndent = this.addIndentation();
    this.breakLine();
    this._visit(ctx.sourceSpecification());
    this.removeIndentation(innerIndent);
    this.breakLine();
    this._visitTerminalRaw(ctx.RPAREN(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this._visit(ctx.scoreClause());
  };

  visitIndexSpecificationClause = (ctx: IndexSpecificationClauseContext) => {
    const indexSpecificationGrp = this.startGroup();
    const indexGrp = this.startGroup();
    this._visit(ctx.FULLTEXT());
    this._visit(ctx.VECTOR());
    this._visit(ctx.INDEX());
    this._visit(ctx.commandNameExpression());
    this.endGroup(indexGrp);
    const forGrp = this.startGroup();
    this._visit(ctx.forClause());
    this.endGroup(forGrp);
    this.breakLine();
    if (ctx.analyzerClause()) {
      const analyzerGrp = this.startGroup();
      this._visit(ctx.analyzerClause());
      this.endGroup(analyzerGrp);
      this.breakLine();
    }
    if (ctx.whereClause()) {
      const whereGrp = this.startGroup();
      this._visit(ctx.whereClause());
      this.endGroup(whereGrp);
      this.breakLine();
    }
    if (ctx.skip()) {
      const skipGrp = this.startGroup();
      this._visit(ctx.skip());
      this.endGroup(skipGrp);
      this.breakLine();
    }
    const limitGrp = this.startGroup();
    this._visit(ctx.limit());
    this.endGroup(limitGrp);
    this.endGroup(indexSpecificationGrp);
  };

  visitCombinedSpecificationClause = (
    ctx: CombinedSpecificationClauseContext,
  ) => {
    this._visit(ctx.COMBINE());
    this._visitTerminalRaw(ctx.LPAREN());
    const combineIndent = this.addIndentation();
    const combinedSpecificationBodyGrp = this.startGroup();
    this.breakLine();
    this._visit(ctx.combinedSpecificationBody());
    this.endGroup(combinedSpecificationBodyGrp);
    this.removeIndentation(combineIndent);
    this.breakLine();
    this._visitTerminalRaw(ctx.RPAREN(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this._visit(ctx.USING());
    this._visit(ctx.WRRF());
    this._visit(ctx.WITH());
    this._visit(ctx.CONSTANT());
    this._visit(ctx.expression());
    this._visit(ctx.limit());
  };

  visitWeightedSource = (ctx: WeightedSourceContext) => {
    const sourceSpecificationGrp = this.startGroup();
    this._visit(ctx.sourceSpecification());
    this.endGroup(sourceSpecificationGrp);
    const weightGrp = this.startGroup();
    this._visit(ctx.WEIGHT());
    const exprIndent = this.addIndentation();
    this._visit(ctx.expression());
    this.removeIndentation(exprIndent);
    this.endGroup(weightGrp);
  };

  visitCreateClause = (ctx: CreateClauseContext) => {
    const createClauseGrp = this.startGroup();
    this._visit(ctx.CREATE());
    const createIndent = this.addIndentation();
    this._visit(ctx.patternList());
    this.endGroup(createClauseGrp);
    this.removeIndentation(createIndent);
  };

  visitInsertClause = (ctx: InsertClauseContext) => {
    const insertClauseGrp = this.startGroup();
    this._visit(ctx.INSERT());
    this._visit(ctx.insertPatternList());
    this.endGroup(insertClauseGrp);
  };

  visitDeleteClause = (ctx: DeleteClauseContext) => {
    const deleteClauseGrp = this.startGroup();
    if (ctx.DETACH() || ctx.NODETACH()) {
      this._visit(ctx.DETACH());
      this._visit(ctx.NODETACH());
      this.avoidBreakBetween();
    }
    this._visit(ctx.DELETE());
    const deleteIndent = this.addIndentation();
    const n = ctx.expression().length;
    for (let i = 0; i < n; i++) {
      this._visit(ctx.expression(i));
      if (i < n - 1) {
        this._visit(ctx.COMMA(i));
      }
    }
    this.removeIndentation(deleteIndent);
    this.endGroup(deleteClauseGrp);
  };

  visitSkip = (ctx: SkipContext) => {
    const skipGrp = this.startGroup();
    this._visit(ctx.OFFSET());
    this._visit(ctx.SKIPROWS());
    const skipIndent = this.addIndentation();
    this._visit(ctx.expression());
    this.removeIndentation(skipIndent);
    this.endGroup(skipGrp);
  };

  // Separate the return items from the return body so that ORDER BY and LIMIT can be
  // excluded from the whole RETURN group.
  // Used by returnClause and withClause
  _visitReturnBodyReturnItems = (ctx: ReturnBodyContext) => {
    if (ctx.DISTINCT()) {
      this.avoidBreakBetween();
      this._visit(ctx.DISTINCT());
    } else if (ctx.ALL()) {
      this.avoidBreakBetween();
      this._visit(ctx.ALL());
    }
    const returnItemsIndent = this.addIndentation();
    this._visit(ctx.returnItems());
    this.removeIndentation(returnItemsIndent);
  };

  _visitReturnBodyNotItems = (ctx: ReturnBodyContext) => {
    if (ctx.orderBy() || ctx.skip() || ctx.groupBy()) {
      this.breakLine();
      this._visit(ctx.groupBy());
      this.breakLine();
      this._visit(ctx.orderBy());
      this.breakLine();
      this._visit(ctx.skip());
    }
    this._visit(ctx.limit());
  };

  visitReturnClause = (ctx: ReturnClauseContext) => {
    const returnGrp = this.startGroup();
    this._visit(ctx.RETURN());
    this._visitReturnBodyReturnItems(ctx.returnBody());
    this.endGroup(returnGrp);
    this._visitReturnBodyNotItems(ctx.returnBody());
  };

  visitFilterClause = (ctx: FilterClauseContext) => {
    const filterGrp = this.startGroup();
    this._visit(ctx.FILTER());
    if (ctx.WHERE()) {
      this.avoidBreakBetween();
      this._visit(ctx.WHERE());
    }
    const filterIndent = this.addIndentation();
    this._visit(ctx.expression());
    this.endGroup(filterGrp);
    this.removeIndentation(filterIndent);
  };

  visitUnwindClause = (ctx: UnwindClauseContext) => {
    const unwindClauseGrp = this.startGroup();
    this._visit(ctx.UNWIND());
    this.setOneItemProperty();
    const unwindIndent = this.addIndentation();
    this._visit(ctx.expression());
    const asGrp = this.startGroup();
    this.avoidBreakBetween();
    this._visit(ctx.AS());
    const asIndent = this.addIndentation();
    this._visit(ctx.variable());
    this.removeIndentation(asIndent);
    this.removeIndentation(unwindIndent);
    this.endGroup(asGrp);
    this.endGroup(unwindClauseGrp);
  };

  visitLetClause = (ctx: LetClauseContext) => {
    const letGrp = this.startGroup();
    this._visit(ctx.LET());
    const letIndent = this.addIndentation();
    const n = ctx.letItem().length;
    for (let i = 0; i < n; i++) {
      this._visit(ctx.letItem(i));
      if (i < n - 1) {
        this._visit(ctx.COMMA(i));
      }
    }
    this.removeIndentation(letIndent);
    this.endGroup(letGrp);
  };

  visitLetItem = (ctx: LetItemContext) => {
    const letItemGrp = this.startGroup();
    this._visit(ctx.variable());
    this.avoidBreakBetween();
    this._visit(ctx.EQ());
    const expressionIndent = this.addIndentation();
    this._visit(ctx.expression());
    this.removeIndentation(expressionIndent);
    this.endGroup(letItemGrp);
  };

  visitLimit = (ctx: LimitContext) => {
    this.preserveExplicitNewlineBefore(ctx);
    this.breakLine();
    const limitGroup = this.startGroup();
    this._visit(ctx.LIMITROWS());
    this._visit(ctx.expression());
    this.endGroup(limitGroup);
  };

  visitReturnItem = (ctx: ReturnItemContext) => {
    this._visit(ctx.expression());
    if (ctx.AS() || ctx.variable()) {
      const asGrp = this.startGroup();
      if (ctx.AS()) {
        this.avoidBreakBetween();
      }
      const asIndent = this.addIndentation();
      this._visit(ctx.AS());
      this.avoidBreakBetween();
      this._visit(ctx.variable());
      this.endGroup(asGrp);
      this.removeIndentation(asIndent);
    }
  };

  visitReturnItems = (ctx: ReturnItemsContext) => {
    if (ctx.TIMES()) {
      this._visit(ctx.TIMES());
    }
    const n = ctx.returnItem().length;
    if (n === 1) {
      this.setOneItemProperty();
    }
    let commaIdx = 0;
    if (ctx.TIMES() && n > 0) {
      this._visit(ctx.COMMA(commaIdx));
      commaIdx++;
    }
    for (let i = 0; i < n; i++) {
      const returnItemGrp = this.startGroup();
      this._visit(ctx.returnItem(i));
      if (i < n - 1) {
        this._visit(ctx.COMMA(commaIdx));
        commaIdx++;
      }
      this.endGroup(returnItemGrp);
    }
  };

  // Handled separately because count star is its own thing
  visitCountStar = (ctx: CountStarContext) => {
    this._visitTerminalRaw(ctx.COUNT());
    this._visit(ctx.LPAREN());
    this._visitTerminalRaw(ctx.TIMES());
    this._visit(ctx.RPAREN());
  };

  visitReduceExpression = (ctx: ReduceExpressionContext) => {
    this._visitTerminalRaw(ctx.REDUCE());
    this._visit(ctx.LPAREN());
    this.concatenate();
    const reduceIndent = this.addIndentation();
    const reduceExprGrp = this.startGroup();
    const firstArgumentGrp = this.startGroup();
    this.avoidSpaceBetween();
    this._visit(ctx.variable(0));
    this._visit(ctx.EQ());
    this._visit(ctx.expression(0));
    this._visitTerminalRaw(ctx.COMMA());
    this.endGroup(firstArgumentGrp);
    const secondArgumentGrp = this.startGroup();
    const inGrp = this.startGroup();
    this._visit(ctx.variable(1));
    this._visit(ctx.IN());
    this.setOneItemProperty();
    this.endGroup(inGrp);
    this._visit(ctx.expression(1));
    this.avoidBreakBetween();
    this._visit(ctx.BAR());
    const expressionGrp = this.startGroup();
    const reduceExprIndent = this.addIndentation();
    this._visit(ctx.expression(2));
    this.removeIndentation(reduceExprIndent);
    this.endGroup(expressionGrp);
    this.endGroup(secondArgumentGrp);
    this._visit(ctx.RPAREN());
    this.endGroup(reduceExprGrp);
    this.removeIndentation(reduceIndent);
  };

  visitAllReduceExpressionValidArguments = (
    ctx: AllReduceExpressionValidArgumentsContext,
  ) => {
    this._visitTerminalRaw(ctx.ALLREDUCE());
    this.avoidSpaceBetween();
    this.avoidBreakBetween();
    this._visit(ctx.LPAREN());
    this.concatenate();
    const reduceIndent = this.addIndentation();
    const reduceExprGrp = this.startGroup();
    const firstArgumentGrp = this.startGroup();
    this.avoidSpaceBetween();
    this._visit(ctx.variable(0));
    this._visit(ctx.EQ());
    this._visit(ctx.expression(0));
    this._visitTerminalRaw(ctx.COMMA(0));
    this.endGroup(firstArgumentGrp);
    const secondArgumentGrp = this.startGroup();
    const inGrp = this.startGroup();
    this._visit(ctx.variable(1));
    this._visit(ctx.IN());
    this.setOneItemProperty();
    this.endGroup(inGrp);
    this._visit(ctx.expression(1));
    this.avoidBreakBetween();
    this._visit(ctx.BAR());
    const expressionGrp = this.startGroup();
    const reduceExprIndent = this.addIndentation();
    this._visit(ctx.expression(2));
    this._visitTerminalRaw(ctx.COMMA(1));
    this._visit(ctx.expression(3));
    this.removeIndentation(reduceExprIndent);
    this.endGroup(expressionGrp);
    this.endGroup(secondArgumentGrp);
    this.avoidSpaceBetween();
    this._visitTerminalRaw(ctx.RPAREN(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this.endGroup(reduceExprGrp);
    this.removeIndentation(reduceIndent);
  };

  // This is actually a rule for an invalid syntax - made for semantic analysis
  // I figure we want this invalid syntax to be formatted as close to the valid syntax as possible
  visitAllReduceExpressionInvalidArguments = (
    ctx: AllReduceExpressionInvalidArgumentsContext,
  ) => {
    this._visitTerminalRaw(ctx.ALLREDUCE());
    this.avoidSpaceBetween();
    this.avoidBreakBetween();
    this._visit(ctx.LPAREN());
    this.concatenate();
    const reduceIndent = this.addIndentation();
    const reduceExprGrp = this.startGroup();
    const children = ctx?.children ?? [];
    let argumentGrp: number = -1;
    if (children.length > 2) {
      this.avoidSpaceBetween();
      for (let i = 2; i < children.length - 1; i++) {
        const c = children[i];
        if (c instanceof ExpressionContext) {
          argumentGrp = this.startGroup();
          this.visit(c);
          //if either COMMA or BAR
        } else if (c instanceof TerminalNode && argumentGrp !== -1) {
          this.visit(c);
          this.endGroup(argumentGrp);
        }
      }
    }
    this.endGroup(argumentGrp);
    this.avoidSpaceBetween();
    this._visitTerminalRaw(ctx.RPAREN(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this.endGroup(reduceExprGrp);
    this.removeIndentation(reduceIndent);
  };

  // Handled separately to avoid spaces between a minus and a number
  visitNumberLiteral = (ctx: NumberLiteralContext) => {
    this._visitTerminalRaw(ctx.MINUS());
    this._visit(ctx.DECIMAL_DOUBLE());
    this._visit(ctx.UNSIGNED_DECIMAL_INTEGER());
    this._visit(ctx.UNSIGNED_HEX_INTEGER());
    this._visit(ctx.UNSIGNED_OCTAL_INTEGER());
  };

  // Handled separately since otherwise they will get weird spacing
  visitLabelExpression = (ctx: LabelExpressionContext) => {
    this._visitTerminalRaw(ctx.COLON());
    this.avoidBreakBetween();
    if (ctx.IS()) {
      this._visit(ctx.IS());
    } else {
      this.avoidSpaceBetween();
    }
    this._visit(ctx.labelExpression4());
  };

  visitLabelComparison = (ctx: LabelComparisonContext) => {
    this._visitTerminalRaw(ctx.COLON());
    this.avoidBreakBetween();
    if (ctx.IS()) {
      this._visit(ctx.IS());
      if (ctx.NOT()) {
        this._visit(ctx.NOT());
      }
      if (ctx.LABELED()) {
        this._visit(ctx.LABELED());
      }
    } else {
      this.avoidSpaceBetween();
    }
    this._visit(ctx.labelExpression4());
  };

  visitLabelExpression4 = (ctx: LabelExpression4Context) => {
    // There is no great way to know which labels have colons before them,
    // so we have to resort to manually checking the types of the children.
    const n = ctx.getChildCount();
    for (let i = 0; i < n; i++) {
      const child = ctx.getChild(i);
      if (child instanceof LabelExpression3Context) {
        this._visit(child);
        if (i > 0) {
          this.concatenate();
        }
      } else if (child instanceof TerminalNode) {
        this.avoidSpaceBetween();
        this.visitTerminal(child);
      }
    }
  };

  visitLabelExpression3 = (ctx: LabelExpression3Context) => {
    const n = ctx.getChildCount();
    for (let i = 0; i < n; i++) {
      const child = ctx.getChild(i);
      if (child instanceof LabelExpression2Context) {
        this._visit(child);
        if (i > 0) {
          this.concatenate();
        }
      } else if (child instanceof TerminalNode) {
        this.avoidSpaceBetween();
        this.visitTerminal(child);
      }
    }
  };

  visitLabelExpression2 = (ctx: LabelExpression2Context) => {
    const n = ctx.EXCLAMATION_MARK().length;
    for (let i = 0; i < n; i++) {
      this._visitTerminalRaw(ctx.EXCLAMATION_MARK(i));
      this.concatenate();
      if (i == n - 1) {
        this.avoidSpaceBetween();
      }
    }
    this._visit(ctx.labelExpression1());
  };

  visitDynamicAnyAllExpression = (ctx: DynamicAnyAllExpressionContext) => {
    this.visit(ctx.DOLLAR());
    this.avoidSpaceBetween();
    const allOrAny = ctx.ALL() ?? ctx.ANY();
    if (allOrAny) this.visitTerminalRaw(allOrAny, { lowerCase: true });
    this.avoidSpaceBetween();
    this.visit(ctx.LPAREN());
    this.visit(ctx.expression());
    this.visit(ctx.RPAREN());
  };

  visitTerminal = (node: TerminalNode) => {
    this._emitPrecedingErrorNodes(node.symbol.tokenIndex);
    if (node.getText().startsWith(MISSING)) {
      return;
    }
    if (this.chunkList.length === 0) {
      this.addCommentsBefore(node);
    }
    if (node.symbol.type === CypherCmdLexer.EOF) {
      return;
    }
    let text = node.getText();
    if (wantsToBeLowerCase(node)) {
      text = text.toLowerCase();
    } else if (wantsToBeUpperCase(node)) {
      text = text.toUpperCase();
    }
    const chunk: RegularChunk = {
      type: 'REGULAR',
      text,
      node,
      groupsStarting: this.pendingGroups,
      groupsEnding: [],
      indentation: [],
    };
    this.pendingGroups = [];
    if (node.symbol.tokenIndex === this.targetToken) {
      chunk.isCursor = true;
    }
    this.chunkList.push(chunk);
    if (wantsToBeConcatenated(node)) {
      this.concatenate();
    }
    this.addCommentsAfter(node);
    this.previousTokenIndex = node.symbol.tokenIndex;
  };

  // Some terminals don't want to have the regular rules applied to them,
  // for instance the . in properties should be handled in a "raw" manner to
  // avoid getting spaces around it (since it is an operator and operators want spaces)
  // But we still need to get the comments, to ensure that in e.g. the query
  // node. // comment
  // prop
  // the comment doesn't disappear
  visitTerminalRaw = (node: TerminalNode, options?: RawTerminalOptions) => {
    this._emitPrecedingErrorNodes(node.symbol.tokenIndex);
    if (node.getText().startsWith(MISSING)) {
      return;
    }
    if (this.chunkList.length === 0) {
      this.addCommentsBefore(node);
    }
    let text = node.getText();
    if (options?.lowerCase) {
      text = text.toLowerCase();
    }
    if (options?.upperCase) {
      text = text.toUpperCase();
    }
    if (options?.spacingChoice === 'EXTRA_SPACE') {
      text += ' ';
    }

    const chunk: RegularChunk = {
      type: 'REGULAR',
      text,
      node,
      groupsStarting: this.pendingGroups,
      groupsEnding: [],
      indentation: [],
    };
    this.pendingGroups = [];
    if (node.symbol.tokenIndex === this.targetToken) {
      chunk.isCursor = true;
    }

    this.chunkList.push(chunk);
    if (!options?.spacingChoice) {
      this.avoidSpaceBetween();
    }
    if (!options?.dontConcatenate && wantsToBeConcatenated(node)) {
      this.concatenate();
    }
    this.addCommentsAfter(node);
    this.previousTokenIndex = node.symbol.tokenIndex;
  };

  // Handled separately because the dollar should not be treated
  // as an operator
  visitParameter = (ctx: ParameterContext) => {
    this._visitTerminalRaw(ctx.DOLLAR());
    this._visit(ctx.parameterName());
    this.concatenate();
  };

  // Literals have casing rules, see
  // https://neo4j.com/docs/cypher-manual/current/styleguide/#cypher-styleguide-casing
  visitBooleanLiteral = (ctx: BooleanLiteralContext) => {
    this._visitTerminalRaw(ctx.TRUE(), {
      lowerCase: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this._visitTerminalRaw(ctx.FALSE(), {
      lowerCase: true,
      spacingChoice: 'SPACE_AFTER',
    });
  };

  visitKeywordLiteral = (ctx: KeywordLiteralContext) => {
    if (ctx.NULL()) {
      this._visitTerminalRaw(ctx.NULL(), {
        lowerCase: true,
        spacingChoice: 'SPACE_AFTER',
      });
    } else {
      this.visitChildren(ctx);
    }
  };

  // The patterns are handled separately because we need spaces
  // between labels and property predicates in patterns
  handleInnerPatternContext = (
    ctx: NodePatternContext | RelationshipPatternContext,
  ) => {
    this._visit(ctx.variable());
    this.avoidBreakBetween();
    this._visit(ctx.labelExpression());
    this.avoidBreakBetween();
    if (ctx instanceof RelationshipPatternContext && ctx.pathLength()) {
      this._visit(ctx.pathLength());
      this.concatenate();
    }
    this._visit(ctx.properties());
    if (ctx.WHERE()) {
      this._visit(ctx.WHERE());
      this._visit(ctx.expression());
    }
  };

  visitPathLength = (ctx: PathLengthContext) => {
    this._visitTerminalRaw(ctx.TIMES());
    if (ctx._single) {
      this._visitTerminalRaw(ctx.UNSIGNED_DECIMAL_INTEGER(0));
      this.concatenate();
    } else if (ctx.DOTDOT()) {
      let idx = 0;
      if (ctx._from_) {
        this._visitTerminalRaw(ctx.UNSIGNED_DECIMAL_INTEGER(idx));
        this.concatenate();
        idx++;
      }
      this._visitTerminalRaw(ctx.DOTDOT());
      this.concatenate();
      if (ctx._to) {
        this._visitTerminalRaw(ctx.UNSIGNED_DECIMAL_INTEGER(idx));
        this.concatenate();
      }
    }
  };

  visitParenthesizedPath = (ctx: ParenthesizedPathContext) => {
    this._visit(ctx.LPAREN());
    const parenthesisIndent = this.addIndentation();
    this.avoidBreakBetween();
    const parenthesizedPathGrp = this.startGroup();
    this._visit(ctx.pattern());
    if (ctx.WHERE()) {
      const whereGrp = this.startGroup();
      this._visit(ctx.WHERE());
      const whereIndent = this.addIndentation();
      const whereExprGrp = this.startGroup();
      this._visit(ctx.expression());
      this.endGroup(whereExprGrp);
      this.endGroup(whereGrp);
      this.removeIndentation(whereIndent);
    }
    this.endGroup(parenthesizedPathGrp);
    this.removeIndentation(parenthesisIndent);
    this._visit(ctx.RPAREN());
    this._visit(ctx.quantifier());
  };

  visitPathPatternNonEmpty = (ctx: PathPatternNonEmptyContext) => {
    if (ctx.getChildCount() === 1) {
      this.visitChildren(ctx);
      return;
    }
    const wrappingGrp = this.startGroup();
    this.visitChildren(ctx);
    this.endGroup(wrappingGrp);
  };

  // Path pattern prefix alternatives: keep keywords on one line
  _visitPathPatternPrefixChildren = (ctx: ParserRuleContext) => {
    const n = ctx.getChildCount();
    for (let i = 0; i < n; i++) {
      const child = ctx.getChild(i);
      this._visit(child as ParserRuleContext | TerminalNode);
      if (i < n - 1) {
        this.avoidBreakBetween();
      }
    }
  };

  visitAllPath = (ctx: AllPathContext) => {
    this._visitPathPatternPrefixChildren(ctx);
  };

  visitAnyPath = (ctx: AnyPathContext) => {
    this._visitPathPatternPrefixChildren(ctx);
  };

  visitAllShortestPath = (ctx: AllShortestPathContext) => {
    this._visitPathPatternPrefixChildren(ctx);
  };

  visitAnyShortestPath = (ctx: AnyShortestPathContext) => {
    this._visitPathPatternPrefixChildren(ctx);
  };

  visitShortestGroup = (ctx: ShortestGroupContext) => {
    this._visitPathPatternPrefixChildren(ctx);
  };

  visitArrowLine = (ctx: ArrowLineContext) => {
    this._visitTerminalRaw(ctx.MINUS());
    this._visitTerminalRaw(ctx.ARROW_LINE());
  };

  visitRelationshipPattern = (ctx: RelationshipPatternContext) => {
    if (ctx.leftArrow()) {
      this.avoidSpaceBetween();
      this._visit(ctx.leftArrow());
    }
    const arrowLineList = ctx.arrowLine();
    // Concatenations are to ensure the (left) arrow remains
    // on the previous line (styleguide rule) if we need to break within the pattern
    this._visit(arrowLineList[0]);
    this.concatenate();
    this.avoidSpaceBetween();
    if (ctx.leftArrow()) {
      this.concatenate();
      this.avoidSpaceBetween();
    }
    if (ctx.LBRACKET()) {
      this._visit(ctx.LBRACKET());
      const relIndent = this.addIndentation();
      const bracketPatternGrp = this.startGroup();
      this.avoidBreakBetween();
      this.handleInnerPatternContext(ctx);
      this.removeIndentation(relIndent);
      this._visit(ctx.RBRACKET());
      this.endGroup(bracketPatternGrp);
    }
    // Same idea with concatenation as above
    this.avoidSpaceBetween();
    this._visit(arrowLineList[1]);
    this.concatenate();
    if (ctx.rightArrow()) {
      this._visit(ctx.rightArrow());
      this.concatenate();
    }
    this.avoidSpaceBetween();
  };

  visitNodePattern = (ctx: NodePatternContext) => {
    this._visit(ctx.LPAREN());
    this.avoidBreakBetween();
    const nodePatternGrp = this.startGroup();
    const nodeIndent = this.addIndentation();
    if (ctx.variable() || ctx.labelExpression() || ctx.properties()) {
      let variableLabelGrp: number | undefined;
      if (ctx.variable() && ctx.labelExpression()) {
        variableLabelGrp = this.startGroup();
      }
      this._visit(ctx.variable());
      this._visit(ctx.labelExpression());
      if (variableLabelGrp !== undefined) {
        this.endGroup(variableLabelGrp);
      }
      this._visit(ctx.properties());
      if (ctx.WHERE()) {
        this._visit(ctx.WHERE());
        this._visit(ctx.expression());
      }
    } else {
      this._visit(ctx.WHERE());
      this._visit(ctx.expression());
    }
    this.removeIndentation(nodeIndent);
    this._visit(ctx.RPAREN());
    this.endGroup(nodePatternGrp);
  };

  visitPattern = (ctx: PatternContext) => {
    // Don't create an unnecessary group if we don't also have a path
    if (!ctx.variable() && !ctx.pathPatternPrefix()) {
      this.visitChildren(ctx);
      return;
    }
    let wholePatternGrp: number | undefined;
    let patternIndent: number | undefined;
    const variable = ctx.variable();
    if (variable) {
      wholePatternGrp = this.startGroup();
      this._visit(variable);
      this.avoidBreakBetween();
      this._visit(ctx.EQ());
      patternIndent = this.addIndentation();
    }
    const selectorAnonymousPatternGrp = this.startGroup();
    if (ctx.pathPatternPrefix()) {
      const selectorGroup = this.startGroup();
      this._visit(ctx.pathPatternPrefix());
      this.endGroup(selectorGroup);
    }
    const anonymousPatternGrp = this.startGroup();
    this._visit(ctx.anonymousPattern());
    if (patternIndent !== undefined) {
      this.removeIndentation(patternIndent);
    }
    this.endGroup(anonymousPatternGrp);
    this.endGroup(selectorAnonymousPatternGrp);
    this.endGroup(wholePatternGrp);
  };

  visitPatternElement = (ctx: PatternElementContext) => {
    const n = ctx.getChildCount();
    let i = 0;

    while (i < n) {
      const child = ctx.getChild(i);

      if (
        child instanceof NodePatternContext &&
        i + 1 < n &&
        ctx.getChild(i + 1) instanceof RelationshipPatternContext
      ) {
        i = this._processNodeRelSequence(ctx, i, n);
      } else if (child instanceof ParenthesizedPathContext) {
        this.visitParenthesizedPath(child);
        i++;
      } else {
        this._visit(child as ParserRuleContext);
        i++;
      }
    }
  };

  // Very convoluted logic related to visitPatternElement, used becase we want to be able
  // to put groups around node patterns and relationships like this: START (node)-[rel](qpp?) END
  // and the grammar is very unhelpful...
  _processNodeRelSequence = (
    ctx: PatternElementContext,
    startIndex: number,
    n: number,
  ): number => {
    let i = startIndex;
    let nodeRelPatternGrp = this.startGroup();

    this.visitNodePattern(ctx.getChild(i) as NodePatternContext);
    i++;
    while (i < n && ctx.getChild(i) instanceof RelationshipPatternContext) {
      const relPatternIndent = this.addIndentation();
      this.visitRelationshipPattern(
        ctx.getChild(i) as RelationshipPatternContext,
      );
      i++;
      this.removeIndentation(relPatternIndent);

      if (i < n && ctx.getChild(i) instanceof QuantifierContext) {
        this.visitQuantifier(ctx.getChild(i) as QuantifierContext);
        i++;
      }
      this.endGroup(nodeRelPatternGrp);
      if (i < n && ctx.getChild(i) instanceof NodePatternContext) {
        if (
          i + 1 < n &&
          ctx.getChild(i + 1) instanceof RelationshipPatternContext
        ) {
          nodeRelPatternGrp = this.startGroup();
        }
        this.visitNodePattern(ctx.getChild(i) as NodePatternContext);
        i++;
      } else {
        break;
      }
    }
    return i;
  };

  visitPatternList = (ctx: PatternListContext) => {
    const n = ctx.pattern().length;
    const wholePatternListGrp = this.startGroup();
    for (let i = 0; i < n; i++) {
      const patternListItemGrp = this.startGroup();
      this._visit(ctx.pattern(i));
      if (i < n - 1) {
        this._visit(ctx.COMMA(i));
      }
      this.endGroup(patternListItemGrp);
    }
    this.endGroup(wholePatternListGrp);
  };

  visitPatternComprehension = (ctx: PatternComprehensionContext) => {
    const patternComprehensionGrp = this.startGroup();
    this._visit(ctx.LBRACKET());
    const patternIndent = this.addIndentation();
    if (ctx.variable()) {
      this._visit(ctx.variable());
      this.avoidBreakBetween();
      this._visit(ctx.EQ());
    }
    const pathPatternGrp = this.startGroup();
    this._visit(ctx.pathPatternNonEmpty());
    this.endGroup(pathPatternGrp);
    if (ctx.WHERE()) {
      const whereGrp = this.startGroup();
      this._visit(ctx.WHERE());
      const whereIndent = this.addIndentation();
      this._visit(ctx._whereExp);
      this.removeIndentation(whereIndent);
      this.endGroup(whereGrp);
    }
    this._visit(ctx.BAR());
    this.avoidBreakBetween();
    this._visit(ctx._barExp);
    this.removeIndentation(patternIndent);
    this._visitTerminalRaw(ctx.RBRACKET(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this.endGroup(patternComprehensionGrp);
  };

  // Handled separately because we never want to split within the quantifier.
  // So we fully concatenate it to ensure it's part of the same chunk.
  visitQuantifier = (ctx: QuantifierContext) => {
    if (ctx.PLUS() || ctx.TIMES()) {
      this.visitChildren(ctx);
      this.concatenate();
      this.avoidSpaceBetween();
      return;
    }
    if (!ctx._from_ && !ctx._to) {
      this.visitChildren(ctx);
      this.concatenate();
      this.concatenate();
      this.concatenate();
      this.avoidSpaceBetween();
      return;
    }
    if (!ctx._from_) {
      this._visitTerminalRaw(ctx.LCURLY(), { spacingChoice: 'EXTRA_SPACE' });
    } else {
      this._visit(ctx.LCURLY());
    }
    this.concatenate();
    let idx = 0;
    if (ctx._from_) {
      this._visit(ctx.UNSIGNED_DECIMAL_INTEGER(idx));
      this.concatenate();
      idx++;
    }
    if (ctx._to) {
      this._visit(ctx.COMMA());
      this.concatenate();
      this._visit(ctx.UNSIGNED_DECIMAL_INTEGER(idx));
      this.concatenate();
    } else {
      this._visitTerminalRaw(ctx.COMMA(), { spacingChoice: 'EXTRA_SPACE' });
      this.concatenate();
    }
    this._visit(ctx.RCURLY());
    this.concatenate();
    this.avoidSpaceBetween();
  };

  // Handled separately because the dots aren't operators
  visitNamespace = (ctx: NamespaceContext) => {
    const n = ctx.DOT().length;
    for (let i = 0; i < n; i++) {
      this._visit(ctx.symbolicNameString(i));
      this.avoidSpaceBetween();
      this._visitTerminalRaw(ctx.DOT(i));
    }
  };

  // Handled separately because the dot is not an operator
  visitProperty = (ctx: PropertyContext) => {
    this._visitTerminalRaw(ctx.DOT());
    if (!(ctx.parent instanceof MapProjectionElementContext)) {
      this.concatenate();
    }
    this._visit(ctx.propertyKeyName());
    this.concatenate();
  };

  // Handled separately because where is not a clause (it is a subclause)
  visitWhereClause = (ctx: WhereClauseContext) => {
    this.preserveExplicitNewlineBefore(ctx);
    this.mustBreakBetween();
    const whereClauseGrp = this.startGroup();
    this._visit(ctx.WHERE());
    const whereIndent = this.addIndentation();
    this._visit(ctx.expression());
    this.endGroup(whereClauseGrp);
    this.removeIndentation(whereIndent);
  };

  visitParenthesizedExpression = (ctx: ParenthesizedExpressionContext) => {
    this._visit(ctx.LPAREN());
    const parenthesisIndent = this.addIndentation();
    this.avoidBreakBetween();
    const parenthesizedExprGrp = this.startGroup();
    this._visit(ctx.expression());
    this.removeIndentation(parenthesisIndent);
    this._visit(ctx.RPAREN());
    this.endGroup(parenthesizedExprGrp);
  };

  visitBinaryExpression = (ctx: ParserRuleContext) => {
    const n = ctx.getChildCount();
    if (n === 1) {
      this.visitChildren(ctx);
      return;
    }
    const wrappingGrp = this.startGroup();

    let groupId: number | undefined;
    for (let i = 0; i < n; i++) {
      const child = ctx.getChild(i);
      if (child instanceof TerminalNode) {
        this.avoidBreakBetween();
        this.visitTerminal(child);
        this.endGroup(groupId);
      } else if (child instanceof ParserRuleContext) {
        if (i < n - 1) {
          groupId = this.startGroup();
        }
        this._visit(child);
      }
    }
    this.endGroup(wrappingGrp);
  };

  visitExpression = (ctx: ExpressionContext) => {
    this.visitBinaryExpression(ctx);
  };

  visitExpression10 = (ctx: Expression10Context) => {
    this.visitBinaryExpression(ctx);
  };

  visitExpression9 = (ctx: Expression9Context) => {
    const n = ctx.NOT().length;
    if (n === 0) {
      this.visitChildren(ctx);
      return;
    }
    // Technically someome could have 10 NOTs in a row, in which case the avoidBreak
    // could become problematic. But there's no real point in handling that...
    for (let i = 0; i < n; i++) {
      this._visit(ctx.NOT(i));
      this.avoidBreakBetween();
    }
    this.visit(ctx.expression8());
  };

  visitExpression8 = (ctx: Expression8Context) => {
    this.visitBinaryExpression(ctx);
  };

  visitExpression7 = (ctx: Expression7Context) => {
    const comparisonExpression = ctx.comparisonExpression6();
    if (!comparisonExpression) {
      this.visitChildren(ctx);
      return;
    }
    const comparisonExprGrp = this.startGroup();
    this._visit(ctx.expression6());
    this.avoidBreakBetween();
    this.visit(comparisonExpression);
    this.endGroup(comparisonExprGrp);
  };

  visitChronologicalComparison = (ctx: ChronologicalComparisonContext) => {
    this._visitWithoutBreaks(ctx.IS(), ctx.NOT(), ctx.chronologicalOperator());
    this._visit(ctx.expression6());
  };

  visitNullComparison = (ctx: NullComparisonContext) => {
    this._visitWithoutBreaks(ctx.IS(), ctx.NOT(), ctx.NULL());
  };

  visitTypeComparison = (ctx: TypeComparisonContext) => {
    this._visitWithoutBreaks(
      ctx.IS(),
      ctx.NOT(),
      ctx.TYPED(),
      ctx.COLONCOLON(),
    );
    this.avoidBreakBetween();
    this._visit(ctx.type());
  };

  visitType = (ctx: TypeContext) => {
    const n = ctx.typePart().length;
    for (let i = 0; i < n; i++) {
      this._visit(ctx.typePart(i));
      if (i < n - 1) {
        this._visit(ctx.BAR(i));
        this.avoidBreakBetween();
      }
    }
  };

  visitTypePart = (ctx: TypePartContext) => {
    this._visit(ctx.typeName());
    if (ctx.typeNullability()) {
      this.avoidBreakBetween();
      this._visit(ctx.typeNullability());
    }
    for (const suffix of ctx.typeListSuffix()) {
      this.avoidBreakBetween();
      this._visit(suffix);
    }
  };

  // Not _visitWithoutBreaks: LIST<...> and ANY<...> contain a nested type
  // whose own break points should be kept
  visitTypeName = (ctx: TypeNameContext) => {
    const n = ctx.getChildCount();
    for (let i = 0; i < n; i++) {
      const child = ctx.getChild(i);
      if (child instanceof ParserRuleContext || child instanceof TerminalNode) {
        const tokenType =
          child instanceof TerminalNode ? child.symbol.type : undefined;
        if (
          tokenType === CypherCmdLexer.LT ||
          tokenType === CypherCmdLexer.GT ||
          tokenType === CypherCmdLexer.LPAREN
        ) {
          this.avoidSpaceBetween();
        }
        this._visit(child);
        if (tokenType === CypherCmdLexer.LT) {
          this.avoidSpaceBetween();
        }
      }
      if (i < n - 1) {
        this.avoidBreakBetween();
      }
    }
  };

  visitTypeNullability = (ctx: TypeNullabilityContext) => {
    if (ctx.EXCLAMATION_MARK()) {
      this.avoidSpaceBetween();
    }
    this._visitWithoutBreaks(ctx.NOT(), ctx.NULL(), ctx.EXCLAMATION_MARK());
  };

  visitTypeListSuffix = (ctx: TypeListSuffixContext) => {
    this._visitWithoutBreaks(ctx.LIST(), ctx.ARRAY(), ctx.typeNullability());
  };

  visitNormalFormComparison = (ctx: NormalFormComparisonContext) => {
    this._visitWithoutBreaks(
      ctx.IS(),
      ctx.NOT(),
      ctx.normalForm(),
      ctx.NORMALIZED(),
    );
  };

  visitExpression6 = (ctx: Expression6Context) => {
    this.visitBinaryExpression(ctx);
  };

  visitExpression5 = (ctx: Expression5Context) => {
    this.visitBinaryExpression(ctx);
  };

  visitExpression2 = (ctx: Expression2Context) => {
    this._visit(ctx.expression1());
    for (const postFix of ctx.postFix()) {
      this.avoidSpaceBetween();
      this._visit(postFix);
    }
  };

  visitIndexPostfix = (ctx: IndexPostfixContext) => {
    this.avoidSpaceBetween();
    this.avoidBreakBetween();
    const indexPostfixGrp = this.startGroup();
    this._visit(ctx.LBRACKET());
    this.avoidBreakBetween();
    this._visit(ctx.expression());
    this._visit(ctx.RBRACKET());
    this.endGroup(indexPostfixGrp);
  };

  visitRangePostfix = (ctx: RangePostfixContext) => {
    this.avoidSpaceBetween();
    this.avoidBreakBetween();
    const rangePostfixGrp = this.startGroup();
    this._visit(ctx.LBRACKET());
    if (ctx._fromExp) {
      this._visit(ctx.expression(0));
    }
    if (ctx.DOTDOT()) {
      this.avoidSpaceBetween();
      this._visit(ctx.DOTDOT());
      this.avoidSpaceBetween();
    }
    if (ctx._toExp) {
      if (ctx._fromExp) {
        this._visit(ctx.expression(1));
      } else {
        this._visit(ctx.expression(0));
      }
    }
    this.avoidSpaceBetween();
    this._visit(ctx.RBRACKET());
    this.endGroup(rangePostfixGrp);
  };

  // Handled separately because it contains subclauses (and thus indentation rules)
  visitExistsExpression = (ctx: ExistsExpressionContext) => {
    this._visit(ctx.EXISTS());
    this.avoidBreakBetween();
    this._visit(ctx.LCURLY());
    if (ctx.queryWithLocalDefinitions()) {
      this.breakLine();
      const queryIndent = this.addIndentation();
      this._visit(ctx.queryWithLocalDefinitions());
      this.removeIndentation(queryIndent);
      this.mustBreakBetween();
      this._visit(ctx.RCURLY());
    } else if (ctx.whereClause()) {
      const whereIndent = this.addIndentation();
      this.breakLine();
      this._visit(ctx.matchMode());
      this.mustBreakBetween();
      this._visit(ctx.patternList());
      this.mustBreakBetween();
      this._visit(ctx.whereClause());
      this.mustBreakBetween();
      this.removeIndentation(whereIndent);
      this._visit(ctx.RCURLY());
    } else {
      this._visit(ctx.matchMode());
      this._visit(ctx.patternList());
      this._visit(ctx.RCURLY());
    }
  };

  visitCollectExpression = (ctx: CollectExpressionContext) => {
    this._visit(ctx.COLLECT());
    this.avoidBreakBetween();
    this._visit(ctx.LCURLY());
    const queryIndent = this.addIndentation();
    this._visit(ctx.queryWithLocalDefinitions());
    this.removeIndentation(queryIndent);
    this.breakLine();
    this._visit(ctx.RCURLY());
  };

  visitCountExpression = (ctx: CountExpressionContext) => {
    this._visit(ctx.COUNT());
    this.avoidBreakBetween();
    this._visit(ctx.LCURLY());

    if (ctx.queryWithLocalDefinitions()) {
      const queryIndent = this.addIndentation();
      this._visit(ctx.queryWithLocalDefinitions());
      this.removeIndentation(queryIndent);
      this.breakLine();
      this.mustBreakBetween();
      this._visit(ctx.RCURLY());
    } else {
      this._visit(ctx.matchMode());
      this._visit(ctx.patternList());
      this._visit(ctx.whereClause());
      this._visit(ctx.RCURLY());
    }
  };

  visitCaseAlternative = (ctx: CaseAlternativeContext) => {
    const wholeAlternativeGrp = this.startGroup();
    const wholeAlternativeIndent = this.addIndentation();
    this._visit(ctx.WHEN());
    const whenIndent = this.addIndentation();
    this._visit(ctx.expression(0));
    const thenGrp = this.startGroup();
    this._visit(ctx.THEN());
    const thenIndent = this.addIndentation();
    this._visit(ctx.expression(1));
    this.removeIndentation(thenIndent);
    this.removeIndentation(whenIndent);
    this.endGroup(thenGrp);
    this.removeIndentation(wholeAlternativeIndent);
    this.endGroup(wholeAlternativeGrp);
  };

  // Handled separately since cases want newlines
  visitCaseExpression = (ctx: CaseExpressionContext) => {
    const wholeCaseGrp = this.startGroup();
    this.mustBreakBetween();
    this.visit(ctx.CASE());
    for (const alternative of ctx.caseAlternative()) {
      this.mustBreakBetween();
      this.visit(alternative);
    }
    if (ctx.ELSE()) {
      const elseGrp = this.startGroup();
      const wholeElseIndent = this.addIndentation();
      this.mustBreakBetween();
      this._visit(ctx.ELSE());
      const elseIndent = this.addIndentation();
      this._visit(ctx.expression());
      this.removeIndentation(elseIndent);
      this.removeIndentation(wholeElseIndent);
      this.endGroup(elseGrp);
    }
    this.mustBreakBetween();
    this.visit(ctx.END());
    this.endGroup(wholeCaseGrp);
  };

  visitExtendedCaseAlternative = (ctx: ExtendedCaseAlternativeContext) => {
    const wholeAlternativeIndent = this.addIndentation();
    const wholeAlternativeGrp = this.startGroup();
    this._visit(ctx.WHEN());
    const whenIndent = this.addIndentation();
    const n = ctx.extendedWhen().length;
    for (let i = 0; i < n; i++) {
      this._visit(ctx.extendedWhen(i));
      if (i < n - 1) {
        this._visit(ctx.COMMA(i));
      }
    }
    const thenGrp = this.startGroup();
    this._visit(ctx.THEN());
    const thenIndent = this.addIndentation();
    this._visit(ctx.expression());
    this.removeIndentation(thenIndent);
    this.removeIndentation(whenIndent);
    this.endGroup(thenGrp);
    this.removeIndentation(wholeAlternativeIndent);
    this.endGroup(wholeAlternativeGrp);
  };

  visitExtendedCaseExpression = (ctx: ExtendedCaseExpressionContext) => {
    const wholeCaseGrp = this.startGroup();
    this.mustBreakBetween();
    this.visit(ctx.CASE());
    this.avoidBreakBetween();
    this._visit(ctx.expression(0));
    this.mustBreakBetween();
    for (const alternative of ctx.extendedCaseAlternative()) {
      this.mustBreakBetween();
      this.visit(alternative);
    }
    if (ctx.ELSE()) {
      const elseGrp = this.startGroup();
      const wholeElseIndent = this.addIndentation();
      this.mustBreakBetween();
      this._visit(ctx.ELSE());
      const elseIndent = this.addIndentation();
      this._visit(ctx.expression(1));
      this.removeIndentation(elseIndent);
      this.removeIndentation(wholeElseIndent);
      this.endGroup(elseGrp);
    }
    this.mustBreakBetween();
    this._visit(ctx.END());
    this.endGroup(wholeCaseGrp);
  };

  visitQueryWithLocalDefinitions = (ctx: QueryWithLocalDefinitionsContext) => {
    for (let i = 0; i < ctx.localDefinition().length; i++) {
      this._visit(ctx.DEFINE(i));
      this.avoidBreakBetween();
      this._visit(ctx.localDefinition(i));
      this.breakLine();
    }
    for (let i = 0; i < ctx.VALUE().length; i++) {
      this._visit(ctx.VALUE(i));
      this.avoidBreakBetween();
      this._visit(ctx.valueDefinitionClause(i));
      this.breakLine();
    }
    this.visit(ctx.nextStatement());
  };

  visitLocalProcedureDefinition = (ctx: LocalProcedureDefinitionContext) => {
    this._visit(ctx.procedureName());
    this.avoidSpaceBetween();
    this.avoidBreakBetween();
    this._visit(ctx.localInputFieldsSignature());
    if (ctx.typed()) {
      this._visit(ctx.typed());
      this._visit(ctx.localOutputFieldsSignature());
    }
    this.avoidBreakBetween();
    this._visit(ctx.LCURLY());
    const queryIndent = this.addIndentation();
    this.breakLine();
    this._visit(ctx.queryWithLocalDefinitions());
    this.removeIndentation(queryIndent);
    this.breakLine();
    this._visit(ctx.RCURLY());
  };

  visitLocalFunctionDefinition = (ctx: LocalFunctionDefinitionContext) => {
    this._visit(ctx.functionName());
    this.avoidSpaceBetween();
    this.avoidBreakBetween();
    this._visit(ctx.localInputFieldsSignature());
    if (ctx.typed()) {
      this._visit(ctx.typed());
      this._visit(ctx.type());
    }
    this._visit(ctx.localFunctionBody());
  };

  visitLocalInputFieldsSignature = (ctx: LocalInputFieldsSignatureContext) => {
    const sigGrp = this.startGroup();
    this._visit(ctx.LPAREN());
    const argsIndent = this.addIndentation();
    const n = ctx.localOptionalFieldSignature().length;
    for (let i = 0; i < n; i++) {
      if (i === 0) {
        this.avoidSpaceBetween();
      }
      const argGrp = this.startGroup();
      this._visit(ctx.localOptionalFieldSignature(i));
      if (i < n - 1) {
        this._visit(ctx.COMMA(i));
      }
      this.endGroup(argGrp);
    }
    if (n > 0) {
      this.avoidSpaceBetween();
    }
    this.removeIndentation(argsIndent);
    this._visitTerminalRaw(ctx.RPAREN(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this.endGroup(sigGrp);
  };

  visitLocalOutputFieldsSignature = (
    ctx: LocalOutputFieldsSignatureContext,
  ) => {
    const sigGrp = this.startGroup();
    this._visit(ctx.LPAREN());
    const argsIndent = this.addIndentation();
    const n = ctx.localMandatoryFieldSignature().length;
    for (let i = 0; i < n; i++) {
      if (i === 0) {
        this.avoidSpaceBetween();
      }
      const argGrp = this.startGroup();
      this._visit(ctx.localMandatoryFieldSignature(i));
      if (i < n - 1) {
        this._visit(ctx.COMMA(i));
      }
      this.endGroup(argGrp);
    }
    if (n > 0) {
      this.avoidSpaceBetween();
    }
    this.removeIndentation(argsIndent);
    this._visitTerminalRaw(ctx.RPAREN(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this.endGroup(sigGrp);
  };

  visitQueryBody = (ctx: QueryBodyContext) => {
    this.avoidBreakBetween();
    this._visit(ctx.LCURLY());
    const queryIndent = this.addIndentation();
    this.breakLine();
    this._visit(ctx.queryWithLocalDefinitions());
    this.removeIndentation(queryIndent);
    this.breakLine();
    this._visit(ctx.RCURLY());
  };

  // Handled separately because it wants indentation and line breaks
  visitSubqueryClause = (ctx: SubqueryClauseContext) => {
    this._visit(ctx.OPTIONAL());
    this._visit(ctx.CALL());
    this._visit(ctx.subqueryScope());
    this.avoidBreakBetween();
    this._visit(ctx.LCURLY());
    const queryIndent = this.addIndentation();
    this.breakLine();
    this._visit(ctx.queryWithLocalDefinitions());
    this.removeIndentation(queryIndent);
    this.breakLine();
    this._visit(ctx.RCURLY());
    this._visit(ctx.subqueryInTransactionsParameters());
  };

  visitSubqueryScope = (ctx: SubqueryScopeContext) => {
    this.avoidBreakBetween();
    const subqueryScopeGrp = this.startGroup();
    this._visit(ctx.LPAREN());
    const subqueryScopeIndent = this.addIndentation();
    if (ctx.TIMES()) {
      this._visit(ctx.TIMES());
    } else {
      const n = ctx.variable().length;
      for (let i = 0; i < n; i++) {
        const functionArgGrp = this.startGroup();
        this._visit(ctx.variable(i));
        if (i < n - 1) {
          this._visit(ctx.COMMA(i));
        }
        this.endGroup(functionArgGrp);
      }
    }
    this.avoidSpaceBetween();
    this.removeIndentation(subqueryScopeIndent);
    this._visitTerminalRaw(ctx.RPAREN(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this.endGroup(subqueryScopeGrp);
  };

  // Handled separately because NEXT wants line breaks between queries
  visitNextStatement = (ctx: NextStatementContext) => {
    this._visit(ctx.regularQuery(0));
    const n = ctx.regularQuery().length - 1;
    for (let i = 0; i < n; i++) {
      this.doubleBreakBetween();
      this._visit(ctx.NEXT(i));
      this.doubleBreakBetween();
      this._visit(ctx.regularQuery(i + 1));
    }
  };

  // Handled separately because UNION wants to look a certain way
  visitUnion = (ctx: UnionContext) => {
    this._visit(ctx.singleQuery(0));
    const n = ctx.singleQuery().length - 1;
    for (let i = 0; i < n; i++) {
      const unionIndent = this.addIndentation();
      this.breakLine();
      this._visit(ctx.UNION(i));
      this.removeIndentation(unionIndent);
      if (ctx.ALL(i)) {
        this._visit(ctx.ALL(i));
      } else if (ctx.DISTINCT(i)) {
        this._visit(ctx.DISTINCT(i));
      }
      this.breakLine();
      this._visit(ctx.singleQuery(i + 1));
    }
  };

  visitNormalizeFunction = (ctx: NormalizeFunctionContext) => {
    this._visitTerminalRaw(ctx.NORMALIZE());
    this.avoidSpaceBetween();
    this.avoidBreakBetween();
    this._visit(ctx.LPAREN());
    const normalizeGrp = this.startGroup();
    this.avoidBreakBetween();
    this.avoidSpaceBetween();
    this._visit(ctx.expression());
    if (ctx.COMMA()) {
      this._visit(ctx.COMMA());
      this._visit(ctx.normalForm());
    }
    this._visit(ctx.RPAREN());
    this.endGroup(normalizeGrp);
  };

  visitVectorFunction = (ctx: VectorFunctionContext) => {
    const vectorGrp = this.startGroup();
    this._visitTerminalRaw(ctx.VECTOR());
    this.avoidSpaceBetween();
    this.avoidBreakBetween();
    this._visit(ctx.LPAREN());
    const vectorArgsIndent = this.addIndentation();
    this._visit(ctx._vectorValue);
    this._visit(ctx.COMMA(0));
    this._visit(ctx._dimension);
    this._visit(ctx.COMMA(1));
    this._visit(ctx.vectorCoordinateType());
    this.removeIndentation(vectorArgsIndent);
    this.avoidSpaceBetween();
    this._visitTerminalRaw(ctx.RPAREN(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this.endGroup(vectorGrp);
  };

  visitVectorDistanceFunction = (ctx: VectorDistanceFunctionContext) => {
    const vectorGrp = this.startGroup();
    this._visitTerminalRaw(ctx.VECTOR_DISTANCE());
    this.avoidSpaceBetween();
    this.avoidBreakBetween();
    this._visit(ctx.LPAREN());
    const argsIndent = this.addIndentation();
    this.avoidSpaceBetween();
    this._visit(ctx.expression(0));
    this._visit(ctx.COMMA(0));
    this._visit(ctx.expression(1));
    this._visit(ctx.COMMA(1));
    this._visit(ctx.vectorDistanceMetric());
    this.removeIndentation(argsIndent);
    this.avoidSpaceBetween();
    this._visitTerminalRaw(ctx.RPAREN(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this.endGroup(vectorGrp);
  };

  visitVectorNormFunction = (ctx: VectorNormFunctionContext) => {
    const vectorGrp = this.startGroup();
    this._visitTerminalRaw(ctx.VECTOR_NORM());
    this.avoidSpaceBetween();
    this.avoidBreakBetween();
    this._visit(ctx.LPAREN());
    const argsIndent = this.addIndentation();
    this.avoidSpaceBetween();
    this._visit(ctx.expression());
    this._visit(ctx.COMMA());
    this._visit(ctx.vectorNormDistanceMetric());
    this.removeIndentation(argsIndent);
    this.avoidSpaceBetween();
    this._visitTerminalRaw(ctx.RPAREN(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this.endGroup(vectorGrp);
  };

  visitTrimFunction = (ctx: TrimFunctionContext) => {
    this._visitTerminalRaw(ctx.TRIM());
    this.avoidSpaceBetween();
    this.avoidBreakBetween();
    this._visit(ctx.LPAREN());
    this.avoidBreakBetween();
    const trimGrp = this.startGroup();
    this._visit(ctx.BOTH());
    this._visit(ctx.LEADING());
    this._visit(ctx.TRAILING());
    this._visit(ctx._trimCharacterString);
    this._visit(ctx.FROM());
    this._visit(ctx._trimSource);
    this._visit(ctx.RPAREN());
    this.endGroup(trimGrp);
  };

  visitFunctionInvocation = (ctx: FunctionInvocationContext) => {
    const functionInvocationGrp = this.startGroup();
    const functionNameGrp = this.startGroup();
    this._visit(ctx.functionName());
    this.endGroup(functionNameGrp);
    this.avoidSpaceBetween();
    this.avoidBreakBetween();
    this._visit(ctx.LPAREN());
    const argsIndent = this.addIndentation();
    if (ctx.DISTINCT() || ctx.ALL()) {
      this.avoidSpaceBetween();
    }
    this._visit(ctx.ALL());
    this._visit(ctx.DISTINCT());
    const n = ctx.functionArgument().length;
    if (n === 1) {
      this.setOneItemProperty();
    }
    for (let i = 0; i < n; i++) {
      // Don't put a space between the ( and the first argument
      if (i == 0 && !ctx.DISTINCT() && !ctx.ALL()) {
        this.avoidSpaceBetween();
      }
      const functionArgGrp = this.startGroup();
      this._visit(ctx.functionArgument(i));
      if (i < n - 1) {
        this._visit(ctx.COMMA(i));
      }
      this.endGroup(functionArgGrp);
    }
    this.avoidSpaceBetween();
    this.removeIndentation(argsIndent);
    // Check for right parenthesis
    // Should not avoid break if parenthesis is missing
    // See test 'incomplete function call'
    if (n === 1 && ctx.RPAREN()) {
      this.avoidBreakBetween();
    }
    this._visitTerminalRaw(ctx.RPAREN(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this.endGroup(functionInvocationGrp);
  };

  visitMergeClause = (ctx: MergeClauseContext) => {
    const mergeGrp = this.startGroup();
    this._visit(ctx.MERGE());
    const mergeClauseIndent = this.addIndentation();
    this._visit(ctx.pattern());
    this.removeIndentation(mergeClauseIndent);
    this.endGroup(mergeGrp);
    for (const action of ctx.mergeAction()) {
      this._visit(action);
    }
  };

  // Handled separately because it wants indentation
  // https://neo4j.com/docs/cypher-manual/current/styleguide/#cypher-styleguide-indentation-and-line-breaks
  visitMergeAction = (ctx: MergeActionContext) => {
    this.mustBreakBetween();
    const mergeActionIndent = this.addIndentation();
    this._visit(ctx.ON());
    this.avoidBreakBetween();
    this._visit(ctx.MATCH());
    this._visit(ctx.CREATE());
    this.avoidBreakBetween();
    this.visit(ctx.setClause());
    this.removeIndentation(mergeActionIndent);
  };

  visitSetProp = (ctx: SetPropContext) => {
    this._visit(ctx.expression2());
    this.avoidBreakBetween();
    this._visit(ctx.EQ());
    const exprIndent = this.addIndentation();
    this._visit(ctx.expression());
    this.removeIndentation(exprIndent);
  };

  visitSetProps = (ctx: SetPropsContext) => {
    this._visit(ctx.variable());
    this.avoidBreakBetween();
    this._visit(ctx.EQ());
    const exprIndent = this.addIndentation();
    this._visit(ctx.expression());
    this.removeIndentation(exprIndent);
  };

  visitAddProp = (ctx: AddPropContext) => {
    this._visit(ctx.variable());
    this.avoidBreakBetween();
    this._visit(ctx.PLUSEQUAL());
    const exprIndent = this.addIndentation();
    this._visit(ctx.expression());
    this.removeIndentation(exprIndent);
  };

  visitDynamicProperty = (ctx: DynamicPropertyContext) => {
    const grp = this.startGroup();
    this._visit(ctx.LBRACKET());
    const exprIndent = this.addIndentation();
    this._visit(ctx.expression());
    this.removeIndentation(exprIndent);
    this._visit(ctx.RBRACKET());
    this.endGroup(grp);
  };

  visitSetClause = (ctx: SetClauseContext) => {
    const setClauseGrp = this.startGroup();
    this._visit(ctx.SET());
    const setIndent = this.addIndentation();
    const n = ctx.setItem().length;
    for (let i = 0; i < n; i++) {
      const setItemGrp = this.startGroup();
      this._visit(ctx.setItem(i));
      if (i < n - 1) {
        this._visit(ctx.COMMA(i));
      }
      this.endGroup(setItemGrp);
    }
    this.endGroup(setClauseGrp);
    this.removeIndentation(setIndent);
  };

  // Map has its own formatting rules, see:
  // https://neo4j.com/docs/cypher-manual/current/styleguide/#cypher-styleguide-spacing
  visitMap = (ctx: MapContext) => {
    const mapGrp = this.startGroup();
    this._visit(ctx.LCURLY());
    this.setSpecialSplitProperty();
    const mapIndent = this.addIndentation();
    this.avoidSpaceBetween();
    const n = ctx.expression().length;
    for (let i = 0; i < n; i++) {
      const keyValueGrp = this.startGroup();
      this._visit(ctx.propertyKeyName(i));
      const mapValueIndent = this.addIndentation();
      this._visitTerminalRaw(ctx.COLON(i));
      this.setOneItemProperty();
      this._visit(ctx.expression(i));
      if (i < n - 1) {
        this._visit(ctx.COMMA(i));
      }
      this.endGroup(keyValueGrp);
      this.removeIndentation(mapValueIndent);
    }
    this.avoidSpaceBetween();
    this.removeIndentation(mapIndent);
    this._visitTerminalRaw(ctx.RCURLY(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this.endGroup(mapGrp);
  };

  visitMapComprehensionForList = (ctx: MapComprehensionForListContext) => {
    const mapComprehensionGrp = this.startGroup();
    this._visit(ctx.LCURLY());
    const mapIndent = this.addIndentation();
    const keyValueGrp = this.startGroup();
    this._visit(ctx.variable());
    this.avoidBreakBetween();
    this._visit(ctx.IN());
    this._visit(ctx.expression(0));
    this.endGroup(keyValueGrp);
    if (ctx.WHERE()) {
      const whereGrp = this.startGroup();
      this._visit(ctx.WHERE());
      const whereIndent = this.addIndentation();
      this._visit(ctx._whereExp);
      this.removeIndentation(whereIndent);
      this.endGroup(whereGrp);
    }

    this._visit(ctx.BAR());
    const barGrp = this.startGroup();
    this.avoidBreakBetween();
    this._visit(ctx._keyExp);

    this._visit(ctx.COLON());
    this._visit(ctx._valueExp);

    this.removeIndentation(mapIndent);
    this.endGroup(barGrp);
    this.avoidSpaceBetween();
    this._visitTerminalRaw(ctx.RCURLY(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this.endGroup(mapComprehensionGrp);
  };

  visitMapComprehensionForMap = (ctx: MapComprehensionForMapContext) => {
    const mapComprehensionGrp = this.startGroup();
    this._visit(ctx.LCURLY());
    const mapIndent = this.addIndentation();
    const keyValueGrp = this.startGroup();
    this._visit(ctx._keyVar);
    const mapValueIndent = this.addIndentation();
    this._visitTerminalRaw(ctx.COLON(0));
    this._visit(ctx._valueVar);
    this.removeIndentation(mapValueIndent);
    this.endGroup(keyValueGrp);
    this._visit(ctx.IN());
    this._visit(ctx.expression(0));

    if (ctx.WHERE()) {
      const whereGrp = this.startGroup();
      this._visit(ctx.WHERE());
      const whereIndent = this.addIndentation();
      this._visit(ctx._whereExp);
      this.removeIndentation(whereIndent);
      this.endGroup(whereGrp);
    }

    this._visit(ctx.BAR());
    const barGrp = this.startGroup();

    this.avoidBreakBetween();
    this._visit(ctx._keyExp);

    this._visit(ctx.COLON(1));
    this._visit(ctx._valueExp);

    this.endGroup(barGrp);
    this.removeIndentation(mapIndent);
    this.avoidSpaceBetween();
    this._visitTerminalRaw(ctx.RCURLY(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this.endGroup(mapComprehensionGrp);
  };

  visitMapProjectionElement = (ctx: MapProjectionElementContext) => {
    const propertyKeyName = ctx.propertyKeyName();
    if (propertyKeyName) {
      const grp = this.startGroup();
      this.visit(propertyKeyName);
      this._visit(ctx.COLON());
      const mapValueIndent = this.addIndentation();
      this._visit(ctx.expression());
      this.endGroup(grp);
      this.removeIndentation(mapValueIndent);
    } else if (ctx.DOT()) {
      this._visit(ctx.DOT());
      this._visit(ctx.TIMES());
      this.concatenate();
    } else {
      this.visitChildren(ctx);
    }
  };

  visitMapProjection = (ctx: MapProjectionContext) => {
    const mapWrappingGrp = this.startGroup();
    this._visit(ctx.variable());
    this.setSpecialSplitProperty();
    this.avoidBreakBetween();
    this._visit(ctx.LCURLY());
    const mapProjectionIndent = this.addIndentation();
    this.avoidSpaceBetween();
    const n = ctx.mapProjectionElement().length;
    for (let i = 0; i < n; i++) {
      this._visit(ctx.mapProjectionElement(i));
      if (i < n - 1) {
        this._visit(ctx.COMMA(i));
      }
    }
    this.removeIndentation(mapProjectionIndent);
    this.avoidSpaceBetween();
    this._visitTerminalRaw(ctx.RCURLY(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this.endGroup(mapWrappingGrp);
  };

  visitListItemsPredicate = (ctx: ListItemsPredicateContext) => {
    const wholeListItemGrp = this.startGroup();
    this._visitTerminalRaw(ctx.ALL());
    this._visitTerminalRaw(ctx.ANY());
    this._visitTerminalRaw(ctx.NONE());
    this._visitTerminalRaw(ctx.SINGLE());
    this._visit(ctx.LPAREN());
    const listIndent = this.addIndentation();
    this.concatenate();
    this.avoidSpaceBetween();
    const listGrp = this.startGroup();
    this._visit(ctx.variable());
    const inExprGrp = this.startGroup();
    this.avoidBreakBetween();
    this._visit(ctx.IN());
    this._visit(ctx._inExp);
    this.endGroup(inExprGrp);
    if (ctx.WHERE()) {
      const whereGrp = this.startGroup();
      this._visit(ctx.WHERE());
      const whereIndent = this.addIndentation();
      this._visit(ctx._whereExp);
      this.endGroup(whereGrp);
      this.removeIndentation(whereIndent);
    }
    this.endGroup(listGrp);
    this.removeIndentation(listIndent);
    this.avoidSpaceBetween();
    this._visitTerminalRaw(ctx.RPAREN(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this.endGroup(wholeListItemGrp);
  };

  visitListLiteral = (ctx: ListLiteralContext) => {
    const listGrp = this.startGroup();
    this._visit(ctx.LBRACKET());
    this.setSpecialSplitProperty();
    const listIndent = this.addIndentation();
    const n = ctx.expression().length;
    for (let i = 0; i < n; i++) {
      const listElemGrp = this.startGroup();
      this._visit(ctx.expression(i));
      if (i < n - 1) {
        this._visit(ctx.COMMA(i));
      }
      if (i === n - 1) {
        this.avoidSpaceBetween();
      }
      this.endGroup(listElemGrp);
    }
    this.avoidSpaceBetween();
    this.removeIndentation(listIndent);
    this._visitTerminalRaw(ctx.RBRACKET(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this.endGroup(listGrp);
  };

  visitListComprehension = (ctx: ListComprehensionContext) => {
    const listComprehensionGrp = this.startGroup();
    this._visit(ctx.LBRACKET());
    const listIndent = this.addIndentation();
    const variableExprGrp = this.startGroup();
    this._visit(ctx.variable());
    this.avoidBreakBetween();
    this._visit(ctx.IN());
    this._visit(ctx.expression(0));
    this.endGroup(variableExprGrp);
    if (ctx.WHERE()) {
      const whereGrp = this.startGroup();
      this._visit(ctx.WHERE());
      const whereIndent = this.addIndentation();
      this._visit(ctx._whereExp);
      this.removeIndentation(whereIndent);
      this.endGroup(whereGrp);
    }
    if (ctx.BAR()) {
      this._visit(ctx.BAR());
      this.avoidBreakBetween();
      this._visit(ctx._barExp);
    }
    this.removeIndentation(listIndent);
    this.avoidSpaceBetween();
    this._visitTerminalRaw(ctx.RBRACKET(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
    this.endGroup(listComprehensionGrp);
  };

  visitForeachClause = (ctx: ForeachClauseContext) => {
    this._visit(ctx.FOREACH());
    this._visit(ctx.LPAREN());
    this._visit(ctx.variable());
    this._visit(ctx.IN());
    this._visit(ctx.expression());
    this._visit(ctx.BAR());

    const clauseIndent = this.addIndentation();
    for (const clause of ctx.clause()) {
      this._visit(clause);
    }
    this.removeIndentation(clauseIndent);
    this.breakLine();
    this._visitTerminalRaw(ctx.RPAREN(), {
      dontConcatenate: true,
      spacingChoice: 'SPACE_AFTER',
    });
  };

  visitProcedureName = (ctx: ProcedureNameContext) => {
    const procedureNameGrp = this.startGroup();
    this._visit(ctx.namespace());
    this._visit(ctx.symbolicNameString());
    this.endGroup(procedureNameGrp);
  };

  visitCallClause = (ctx: CallClauseContext) => {
    const callGrp = this.startGroup();
    this._visit(ctx.OPTIONAL());
    this._visit(ctx.CALL());
    const callIndent = this.addIndentation();
    const procedureNameGrp = this.startGroup();
    this._visit(ctx.procedureName());
    this.endGroup(procedureNameGrp);
    const n = ctx.procedureArgument().length;
    if (ctx.LPAREN()) {
      this.avoidSpaceBetween();
      this.avoidBreakBetween();
      this._visit(ctx.LPAREN());
      this.avoidSpaceBetween();
    }
    const indentId2 = this.addIndentation();
    let commaIdx = 0;
    for (let i = 0; i < n; i++) {
      if (i === 0) {
        this.avoidSpaceBetween();
      }
      const procedureArgumentGrp = this.startGroup();
      this._visit(ctx.procedureArgument(i));
      if (i < n - 1) {
        this._visit(ctx.COMMA(commaIdx));
        commaIdx++;
      }
      this.endGroup(procedureArgumentGrp);
    }
    this.removeIndentation(indentId2);
    if (ctx.RPAREN()) {
      this.avoidSpaceBetween();
      this._visitTerminalRaw(ctx.RPAREN(), {
        dontConcatenate: true,
        spacingChoice: 'SPACE_AFTER',
      });
    }
    if (ctx.YIELD()) {
      const yieldGrp = this.startGroup();
      const m = ctx.procedureResultItem().length;
      this._visit(ctx.YIELD());
      if (ctx.TIMES()) {
        this._visit(ctx.TIMES());
        if (m > 1) {
          this._visit(ctx.COMMA(commaIdx));
          commaIdx++;
        }
      }
      if (m > 0) {
        const procedureListGrp = this.startGroup();
        for (let i = 0; i < m; i++) {
          this._visit(ctx.procedureResultItem(i));
          if (i < m - 1) {
            this._visit(ctx.COMMA(commaIdx));
            commaIdx++;
          }
        }
        this.endGroup(procedureListGrp);
      }
      this.endGroup(yieldGrp);
      this._visit(ctx.whereClause());
    }
    this.endGroup(callGrp);
    this.removeIndentation(callIndent);
  };

  visitStringAndListComparison = (ctx: StringAndListComparisonContext) => {
    this._visitWithoutBreaks(
      ctx.REGEQ(),
      ctx.STARTS(),
      ctx.ENDS(),
      ctx.WITH(),
      ctx.CONTAINS(),
      ctx.IN(),
    );
    this.setOneItemProperty();
    this._visit(ctx.expression6());
  };
}

export interface FormattingResult {
  formattedQuery: string;
  newCursorPos?: number; // Only set if cursorPosition is provided
}

export interface FormattingOptions {
  // Not a hard limit, see comment on DEFAULT_MAX_COL
  maxColumn?: number;
  cursorPosition?: number;
}

/**
 * Formats a Cypher query according to the Cypher style guide. Runs in O(n) time.
 * Makes a best-effort attempt if the query is not parseable.
 *
 * @param query - Raw Cypher query string to format.
 * @param formattingOptions - Formatting behaviour flags. `maxColumn` is the maximum
 *     column width for the formatted query (80 recommended, and the default).
 *     `cursorPosition` is the index of the caret in the raw query; if supplied, the
 *     return value includes `newCursorPos` giving its position in the formatted query.
 *
 * @returns An object containing:
 * * `formattedQuery` – formatted query string.
 * * `newCursorPos`   – updated cursor index (only when the caller passed `cursorPosition`).
 */
export function formatQuery(
  query: string,
  formattingOptions?: FormattingOptions,
): FormattingResult {
  const { tree, tokens, unParseable, firstUnParseableToken } =
    getParseTreeAndTokens(query);

  tokens.fill();
  const visitor = new TreePrintVisitor(
    formattingOptions,
    tokens,
    tree,
    query,
    unParseable,
    firstUnParseableToken,
  );
  if (!formattingOptions) return { formattedQuery: visitor.format() };

  const cursorPosition = formattingOptions?.cursorPosition;
  if (cursorPosition === undefined) {
    return {
      formattedQuery: visitor.format(),
    };
  }

  if (cursorPosition >= query.length || cursorPosition <= 0) {
    const result = visitor.format();
    return {
      formattedQuery: result,
      newCursorPos: cursorPosition === 0 ? 0 : result.length,
    };
  }

  const targetToken = findTargetToken(tokens.getTokens(), cursorPosition);
  if (!targetToken) {
    return {
      formattedQuery: visitor.format(),
      newCursorPos: 0,
    };
  }
  const relativePosition = cursorPosition - targetToken.start;
  visitor.targetToken = targetToken.tokenIndex;

  return {
    formattedQuery: visitor.format(),
    newCursorPos: visitor.cursorPos + relativePosition,
  };
}
