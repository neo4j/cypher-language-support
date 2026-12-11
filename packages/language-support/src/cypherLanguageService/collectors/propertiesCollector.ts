import type { ParseTreeListener } from 'antlr4ng';
import {
  VariableContext,
  PropertyKeyNameContext,
  ClauseContext,
  NodePatternContext,
  RelationshipPatternContext,
  InsertNodePatternContext,
  InsertRelationshipPatternContext,
  PropertiesContext,
  Expression2Context,
  ExpressionContext,
  MapContext,
  SetItemContext,
  SetPropContext,
  SetPropsContext,
  AddPropContext,
} from '../../generated-parser/CypherCmdParser.js';
import { findParent } from '../../helpers.js';
import { hasErrorNodesUnder } from '../utils/hasErrorNodesUnder.js';
import type { PropertyType } from '../parsingTypes.js';

/** A node or relationship pattern whose property map holds a property key */
type EnclosingPattern =
  | NodePatternContext
  | RelationshipPatternContext
  | InsertNodePatternContext
  | InsertRelationshipPatternContext;

export class PropertiesCollector implements ParseTreeListener {
  properties: PropertyType[] = [];

  enterEveryRule() {
    /* no-op */
  }
  visitTerminal() {
    /* no-op */
  }
  visitErrorNode() {
    /* no-op */
  }

  exitEveryRule(ctx: unknown) {
    if (ctx instanceof PropertyKeyNameContext) {
      if (ctx.parent && !hasErrorNodesUnder(ctx.parent)) {
        const parentClause = findParent(
          ctx,
          (ctx) => ctx instanceof ClauseContext,
        );
        if (parentClause instanceof ClauseContext) {
          const assignedExpression = this.getAssignedExpression(ctx);
          const inReadClause = this.isReadClause(parentClause);
          const inWriteClause = this.isWriteClause(parentClause);

          if ((inReadClause || inWriteClause) && ctx.start && ctx.stop) {
            const variable = this.getPropertyVariable(ctx);
            const propertyName = ctx.getText().replace(/^`|`$/g, '');

            this.properties.push({
              propertyName,
              variable,
              line: ctx.start.line,
              column: ctx.start.column,
              offsets: {
                start: ctx.start.start,
                end: ctx.stop.stop + 1,
              },
              type:
                inWriteClause && this.isAssignmentTarget(ctx, parentClause)
                  ? 'write'
                  : 'read',
              assignedExpression,
            });
          }
        }
      }
    }
  }

  private getPropertyVariable(
    ctx: PropertyKeyNameContext,
  ): PropertyType['variable'] {
    const enclosingPattern = this.getEnclosingPattern(ctx);
    // Anonymous patterns are referenced by the pattern's start in the symbol table
    const owner = enclosingPattern
      ? (enclosingPattern.variable() ?? enclosingPattern)
      : (this.getMapAssignment(ctx)?.variable() ??
        this.getVariableFromPropertyAccess(ctx));

    if (!owner?.start) {
      return undefined;
    }

    return {
      name: owner instanceof VariableContext ? owner.getText() : undefined,
      start: owner.start.start,
    };
  }

  /**
   * The pattern whose property map holds the key, e.g. `(n {name: ...})` for `name`.
   */
  private getEnclosingPattern(
    ctx: PropertyKeyNameContext,
  ): EnclosingPattern | undefined {
    const map = ctx.parent;
    if (!(map instanceof MapContext)) {
      return undefined;
    }

    // INSERT patterns hold the map directly, other patterns wrap it in `properties`
    const enclosingPattern =
      map.parent instanceof PropertiesContext ? map.parent.parent : map.parent;
    if (
      enclosingPattern instanceof NodePatternContext ||
      enclosingPattern instanceof RelationshipPatternContext ||
      enclosingPattern instanceof InsertNodePatternContext ||
      enclosingPattern instanceof InsertRelationshipPatternContext
    ) {
      return enclosingPattern;
    }

    return undefined;
  }

  private getVariableFromPropertyAccess(
    ctx: PropertyKeyNameContext,
  ): VariableContext | undefined {
    const propertyAccessExpr = findParent(
      ctx,
      (ctx) => ctx instanceof Expression2Context,
    );
    if (propertyAccessExpr instanceof Expression2Context) {
      return propertyAccessExpr.expression1().variable() ?? undefined;
    }

    return undefined;
  }

  /** Checks if a parent clause can assign properties */
  private isWriteClause(clause: ClauseContext): boolean {
    return Boolean(
      clause.mergeClause() ||
      clause.createClause() ||
      clause.insertClause() ||
      clause.setClause() ||
      clause.removeClause(),
    );
  }

  /**
   * Whether the property is assigned to rather than read inside an assigned value,
   * e.g. `name` in `SET n.name = ...`, `CREATE (n {name: ...})` or `SET n += {name: ...}`.
   */
  private isAssignmentTarget(
    ctx: PropertyKeyNameContext,
    clause: ClauseContext,
  ): boolean {
    const enclosingExpression = findParent(
      ctx,
      (node) => node instanceof ExpressionContext || node === clause,
    );
    if (!(enclosingExpression instanceof ExpressionContext)) {
      return true;
    }

    return this.getMapAssignment(ctx) !== undefined;
  }

  /**
   * The SET item assigning a map literal holding the key as a whole,
   * e.g. `SET n = {name: ...}` or `SET n += {name: ...}` for `name`.
   */
  private getMapAssignment(
    ctx: PropertyKeyNameContext,
  ): SetPropsContext | AddPropContext | undefined {
    if (!(ctx.parent instanceof MapContext)) {
      return undefined;
    }

    const setItem = findParent(
      ctx,
      (node) => node instanceof ExpressionContext,
    )?.parent;
    if (
      setItem instanceof SetPropsContext ||
      setItem instanceof AddPropContext
    ) {
      return setItem;
    }

    return undefined;
  }

  /** For a property being assigned, the expression assigned to it */
  private getAssignedExpression(
    ctx: PropertyKeyNameContext,
  ): ExpressionContext | undefined {
    const map = ctx.parent;
    if (map instanceof MapContext && this.getMapAssignment(ctx)) {
      const index = map.propertyKeyName().indexOf(ctx);
      return map.expression(index) ?? undefined;
    }

    const assignment = this.getAssignmentCtx(ctx);
    if (assignment && this.isLeftHandSide(ctx, assignment)) {
      return this.getRightHandExpression(assignment);
    }

    return undefined;
  }

  /** Checks if a parent clause can only read properties */
  private isReadClause(clause: ClauseContext): boolean {
    return Boolean(
      clause.matchClause() ||
      clause.withClause() ||
      clause.returnClause() ||
      clause.letClause() ||
      clause.filterClause() ||
      clause.unwindClause() ||
      clause.forListClause() ||
      clause.callClause() ||
      clause.subqueryClause() ||
      clause.loadCSVClause() ||
      clause.foreachClause() ||
      clause.orderBySkipLimitClause() ||
      clause.deleteClause() ||
      clause.useClause(),
    );
  }

  /** Returns true if ctx is in the left hand side of assigment */
  private isLeftHandSide(
    ctx: PropertyKeyNameContext,
    assignment: SetPropContext,
  ): boolean {
    const postfixes = assignment.expression2().postFix();
    const target = postfixes[postfixes.length - 1];
    // Only accounts for the final property lookup; dynamic keys are ignored.
    return ctx.parent?.parent === target;
  }

  private getRightHandExpression(
    assignment: SetPropContext,
  ): ExpressionContext {
    return assignment.expression();
  }

  private getAssignmentCtx(
    ctx: PropertyKeyNameContext,
  ): SetPropContext | undefined {
    const assignment = findParent(
      ctx,
      (node) => node instanceof SetItemContext,
    );
    // Skip unsupported assigments, such as label assignments.
    if (!(assignment instanceof SetPropContext)) {
      return undefined;
    }

    if (hasErrorNodesUnder(assignment)) return undefined;
    return assignment;
  }
}
