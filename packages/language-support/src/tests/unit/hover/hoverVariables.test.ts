import { CypherLanguageService } from '../../../cypherLanguageService/cypherLanguageService.js';
import type { HoverInfo } from '../../../hoverInformation/hover.js';
import { testData } from '../testData.js';

const dbSchema = testData.mockSchema;
const languageService = new CypherLanguageService();

const unlabeledNodeHoverInfo: HoverInfo = {
  kind: 'variable',
  variable: 'n',
  types: ['Node'],
};

describe('Variable hover', () => {
  test('provides hover info for LET variables', () => {
    const query = 'CYPHER 25 LET x = 50';
    const { symbolTables } = languageService.lint(query, dbSchema);
    languageService.setSymbolsInfo({
      query,
      symbolTables: symbolTables,
    });

    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: 'CYPHER 25 LET '.length,
      dbSchema,
    });
    expect(hoverInfo).toEqual({
      kind: 'variable',
      variable: 'x',
      types: ['Integer'],
    });
  });

  test('provides hover info for MATCHed variables - definition-location', () => {
    const query = 'MATCH (n) RETURN n';
    const { symbolTables } = languageService.lint(query, dbSchema);
    languageService.setSymbolsInfo({
      query,
      symbolTables: symbolTables,
    });

    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: 'MATCH ('.length,
      dbSchema,
    });
    expect(hoverInfo).toEqual(unlabeledNodeHoverInfo);
  });

  test('provides hover info for MATCHed variables - reference-location', () => {
    const query = 'MATCH (n) RETURN n';
    const { symbolTables } = languageService.lint(query, dbSchema);
    languageService.setSymbolsInfo({
      query,
      symbolTables: symbolTables,
    });

    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: 'MATCH (n) RETURN '.length,
      dbSchema,
    });
    expect(hoverInfo).toEqual(unlabeledNodeHoverInfo);
  });

  test('provides hover info for labeled variables - definition-location', () => {
    const query = 'MATCH (n)-[r:KNOWS]->() RETURN n';
    const { symbolTables } = languageService.lint(query, dbSchema);
    languageService.setSymbolsInfo({
      query,
      symbolTables: symbolTables,
    });

    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: 'MATCH (n)-['.length,
      dbSchema,
    });
    expect(hoverInfo).toEqual({
      kind: 'variable',
      variable: 'r',
      types: ['Relationship'],
      labelExpression: 'KNOWS',
    });
  });

  test('provides hover info for labeled variables - reference-location', () => {
    const query = 'MATCH (n)-[r:KNOWS]->() RETURN r';
    const { symbolTables } = languageService.lint(query, dbSchema);
    languageService.setSymbolsInfo({
      query,
      symbolTables: symbolTables,
    });

    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: 'MATCH (n)-[r:KNOWS]->() RETURN '.length,
      dbSchema,
    });
    expect(hoverInfo).toEqual({
      kind: 'variable',
      variable: 'r',
      types: ['Relationship'],
      labelExpression: 'KNOWS',
    });
  });

  test('provides hover info for variables inside a function call', () => {
    const query = 'MATCH (n) RETURN abs(n.age)';
    const { symbolTables } = languageService.lint(query, dbSchema);
    languageService.setSymbolsInfo({
      query,
      symbolTables: symbolTables,
    });

    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: 'MATCH (n) RETURN abs('.length,
      dbSchema,
    });
    expect(hoverInfo).toEqual(unlabeledNodeHoverInfo);
  });

  test('provides hover info for variables with more complex labels', () => {
    const query = 'MATCH (n:Person|Pet) WHERE n:Neighbour RETURN n';
    const { symbolTables } = languageService.lint(query, dbSchema);
    languageService.setSymbolsInfo({
      query,
      symbolTables: symbolTables,
    });

    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: 'MATCH (n:Person|Pet) WHERE '.length,
      dbSchema,
    });
    expect(hoverInfo).toEqual({
      kind: 'variable',
      variable: 'n',
      types: ['Node'],
      labelExpression: '((Person | Pet) & Neighbour)',
    });
  });

  test('Handles scope for shadowing variables', () => {
    const query =
      'MATCH (n:Person) CALL() {MATCH (n:Cat) RETURN n as x} RETURN x';
    const { symbolTables } = languageService.lint(query, dbSchema);
    languageService.setSymbolsInfo({
      query,
      symbolTables: symbolTables,
    });
    const outerHover = languageService.hoverInfo(query, {
      caretPosition: 'MATCH ('.length,
      dbSchema,
    });
    expect(outerHover).toEqual({
      kind: 'variable',
      variable: 'n',
      types: ['Node'],
      labelExpression: 'Person',
    });
    const innerHover = languageService.hoverInfo(query, {
      caretPosition: 'MATCH (n:Person) CALL() {MATCH (n:Cat) RETURN '.length,
      dbSchema,
    });
    expect(innerHover).toEqual({
      kind: 'variable',
      variable: 'n',
      types: ['Node'],
      labelExpression: 'Cat',
    });
  });

  test('provides hover info for escaped variable names', () => {
    const query = 'MATCH (`weird var`) RETURN 1';
    const { symbolTables } = languageService.lint(query, dbSchema);
    languageService.setSymbolsInfo({
      query,
      symbolTables: symbolTables,
    });

    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: 'MATCH (`'.length,
      dbSchema,
    });
    expect(hoverInfo).toEqual({
      kind: 'variable',
      variable: 'weird var',
      types: ['Node'],
    });
  });

  test('provides hover info for keyword-shaped variable names', () => {
    const query = 'MATCH (count) RETURN count';
    const { symbolTables } = languageService.lint(query, dbSchema);
    languageService.setSymbolsInfo({
      query,
      symbolTables: symbolTables,
    });

    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: 'MATCH ('.length,
      dbSchema,
    });
    expect(hoverInfo).toEqual({
      kind: 'variable',
      variable: 'count',
      types: ['Node'],
    });
  });

  test('Does not provide hover info for properties', () => {
    const query = 'MATCH (n:Person) RETURN n.age';
    const { symbolTables } = languageService.lint(query, dbSchema);
    languageService.setSymbolsInfo({
      query,
      symbolTables: symbolTables,
    });
    // The dot of the property access and the property key itself
    const positions = [
      'MATCH (n:Person) RETURN n'.length,
      'MATCH (n:Person) RETURN n.'.length,
    ];

    positions.forEach((caretPosition) => {
      expect(
        languageService.hoverInfo(query, { caretPosition, dbSchema }),
      ).toEqual(undefined);
    });
  });

  test('Does not provide hover info for anonymous node variable', () => {
    const query = 'MATCH (:Person & Neighbour) RETURN 1';
    const { symbolTables } = languageService.lint(query, dbSchema);
    languageService.setSymbolsInfo({
      query,
      symbolTables: symbolTables,
    });
    // The anonymous variable inherits the position of the node pattern, the `(`
    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: 'MATCH '.length,
      dbSchema,
    });
    expect(hoverInfo).toEqual(undefined);
  });

  test('Does not provide hover info for anonymous relationship variable', () => {
    const query = 'MATCH (n)-[:KNOWS]->() RETURN n';
    const { symbolTables } = languageService.lint(query, dbSchema);
    languageService.setSymbolsInfo({
      query,
      symbolTables: symbolTables,
    });
    // The anonymous variable inherits the position of the relationship pattern
    const positions = ['MATCH (n)'.length, 'MATCH (n)-'.length];

    positions.forEach((caretPosition) => {
      expect(
        languageService.hoverInfo(query, { caretPosition, dbSchema }),
      ).toEqual(undefined);
    });
  });

  test('Does not provide hover info for literals', () => {
    const query = 'RETURN 1';
    const { symbolTables } = languageService.lint(query, dbSchema);
    languageService.setSymbolsInfo({
      query,
      symbolTables: symbolTables,
    });
    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: 'RETURN '.length,
      dbSchema,
    });
    expect(hoverInfo).toEqual(undefined);
  });

  test('Provides hover info for parameters', () => {
    const query = 'RETURN $param1';
    const { symbolTables } = languageService.lint(query, dbSchema);
    languageService.setSymbolsInfo({
      query,
      symbolTables: symbolTables,
    });
    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: 'RETURN $par'.length,
      dbSchema,
    });

    expect(hoverInfo).toEqual({
      kind: 'parameter',
      name: 'param1',
      type: 'Float',
      value: '123.4',
    });
  });

  test('Provides hover info for parameters with only a type', () => {
    const query = 'RETURN $typed';
    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: 'RETURN $ty'.length,
      dbSchema: { ...dbSchema, parameters: { typed: { type: 'Date' } } },
    });

    expect(hoverInfo).toEqual({
      kind: 'parameter',
      name: 'typed',
      type: 'Date',
    });
  });

  test('Provides no parameter hover info for undeclared parameters', () => {
    const query = 'RETURN $undeclared';
    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: 'RETURN $und'.length,
      dbSchema,
    });

    expect(hoverInfo).toEqual(undefined);
  });

  test('Provides no parameter hover info for undeclared parameters named like inherited object properties', () => {
    const query = 'RETURN $constructor';
    const hoverInfo = languageService.hoverInfo(query, {
      caretPosition: 'RETURN $con'.length,
      dbSchema,
    });

    expect(hoverInfo).toEqual(undefined);
  });
});
