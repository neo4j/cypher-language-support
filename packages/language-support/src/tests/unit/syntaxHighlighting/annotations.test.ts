import { highlightSyntax } from '../../../syntaxHighlighting/syntaxHighlighting.js';

describe('Annotations highlight', () => {
  test.each([
    ['true', [['true', 'booleanLiteral']]],
    ['false', [['false', 'booleanLiteral']]],
    ['inf', [['inf', 'keywordLiteral']]],
    [
      '-infinity',
      [
        ['-', 'operator'],
        ['infinity', 'keywordLiteral'],
      ],
    ],
    ['nan', [['nan', 'keywordLiteral']]],
    ['"a string"', [['"a string"', 'stringLiteral']]],
  ])(
    'highlights annotation literal %s consistently with expression literals',
    (literal, expectedTokens) => {
      const tokens = highlightSyntax(`@hint(${literal})`);
      expect(
        tokens
          .filter(
            ({ tokenType }) =>
              tokenType !== 'bracket' && tokenType !== 'separator',
          )
          .map(({ token, tokenType }) => [token, tokenType]),
      ).toEqual([
        ['@', 'operator'],
        ['hint', 'symbolicName'],
        ...expectedTokens,
      ]);
    },
  );

  test('highlights annotation literals in named arguments', () => {
    const tokens = highlightSyntax(
      '@hint(a: true, b: false, c: inf, d: -infinity, e: nan, f: "a string")',
    );
    expect(
      tokens
        .filter(
          ({ tokenType }) =>
            tokenType !== 'bracket' && tokenType !== 'separator',
        )
        .map(({ token, tokenType }) => [token, tokenType]),
    ).toEqual([
      ['@', 'operator'],
      ['hint', 'symbolicName'],
      ['a', 'symbolicName'],
      [':', 'operator'],
      ['true', 'booleanLiteral'],
      ['b', 'symbolicName'],
      [':', 'operator'],
      ['false', 'booleanLiteral'],
      ['c', 'symbolicName'],
      [':', 'operator'],
      ['inf', 'keywordLiteral'],
      ['d', 'symbolicName'],
      [':', 'operator'],
      ['-', 'operator'],
      ['infinity', 'keywordLiteral'],
      ['e', 'symbolicName'],
      [':', 'operator'],
      ['nan', 'keywordLiteral'],
      ['f', 'symbolicName'],
      [':', 'operator'],
      ['"a string"', 'stringLiteral'],
    ]);
  });
});
