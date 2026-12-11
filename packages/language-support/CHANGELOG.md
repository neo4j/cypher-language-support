# @neo4j-cypher/language-support

## 2.0.0-next.41

### Patch Changes

- afaa903: Update grammar and semantic analysis to 2026.12

## 2.0.0-next.40

### Patch Changes

- 613dfdc: Enable caching for parsing results
- 9cba15a: Fix formatting of Query console commands
- 20d5c8c: Fix linter crashing on firefox with "Worker is terminated"
- ea87989: Add SHOW CONSTRAINTS YIELD completions
- ecc4d57: Update grammar and semantic analysis to 2026.11
- ea87989: Add constraint polling
- 0b97f5f: Adds support for go-to-definition

## 2.0.0-next.39

### Minor Changes

- 8b991d6: Hover: Return structured `hoverInfo` instead of vscode-languageserver-types `Hover`. Breaking for dependants

### Patch Changes

- b510128: Update grammar and semantic analysis to 2026.10
- b510128: Add fallback when transpiled linter produces errors with faulty positions

## 2.0.0-next.38

### Minor Changes

- 1897def: Functions and procedures information on hover
- 2844ec4: Modify exports for api stability in language-support. Adds "forgotten exports" and most importantly (possibly breaking for dependants) removes export of generated antlr classes (or functions referencing these) - namely "parse", "createParsingResult" and full exports of generated Lexer/Parser files. Exported language support methods for linting, formatting etc no longer take optional "ParsingResult". Antlr grammar is now exported as .g4 files instead - see readme for instructions on how to generate parser/lexer.

### Patch Changes

- d3dbe10: Improve handling of grammar-defined functions (for hover+highlighting)
- 321e370: Add hover on variables
- b38430c: Update grammar and semantic analysis to 2026.09

## 2.0.0-next.37

### Minor Changes

- 6c863cd: Warning on missing property in the database schema

### Patch Changes

- ce3820b: Update grammar and semantic analysis to 2026.08

## 2.0.0-next.36

### Patch Changes

- 50f061e: Fix Group By linting

## 2.0.0-next.35

### Patch Changes

- 6866132: Update grammar and semantic analysis to 2026.07

## 2.0.0-next.34

### Patch Changes

- 2f8b52d: Schema-based linting when connected: warn on labels and relationship types missing from the database and on relationship patterns that contradict the graph schema's direction (#681), with improved warning readability (#685)

## 2.0.0-next.33

### Patch Changes

- 02df611: Hide parameter errors when disconnected
- e69ee30: Update grammar and semantic analysis to 2026.06

## 2.0.0-next.32

### Patch Changes

- cd4ab49: Update grammar and semantic analysis to 2026.05
- 0b2d441: Expand formatter coverage to cover SEARCH, GRAPH TYPE and more. Fixes bugs, for example SHOW ... YIELD formatting bug, and failing to format full query when parsing only fails at the end

## 2.0.0-next.31

### Patch Changes

- 08f94af: adding auto-completion for :auto
- 0763d97: Fix bug in formatter when parser performs error recovery
- 3b2faf5: Rewrite global parserWrapper for instantiated CypherLanguageService objects

  Breaking changes for direct consumers of `@neo4j-cypher/language-support`:

  - Removed export: `parserWrapper`. The same `ParsingResult` as `parserWrapper.parse` would yield can still be received by `createParsingResult` in `CypherLanguageService`. Instances of the new CypherLanguageService class provide helpers for linting/highlighting/completions/signature info where parsing is handled internally.
  - Renamed exports: `applySyntaxColouring` → `highlightSyntax`, `syntaxColouringLegend` → `syntaxHighlightingLegend`
  - `autocomplete()`, `lintCypherQuery()`, `highlightSyntax()`, and `getSignatureInfo()` now take an options object as the third parameter instead of positional args

- ca1bba6: Update grammar and semantic analysis to 2026.04

## 2.0.0-next.30

### Patch Changes

- 0e457d6: Updates grammar and semantic analysis to 2026.03
- b0170f9: Increase path segment completion triggering
- 25fad16: Fix linting of :play command

## 2.0.0-next.29

### Patch Changes

- bfdc70e: Updates grammar and semantic analysis to 2026.02

## 2.0.0-next.28

### Patch Changes

- 5df1435: Updates grammar and semantic analysis to 2026.01

## 2.0.0-next.27

### Patch Changes

- 20b31b6: Fix formatting of dynamic labels
- 68d92a8: Updates dev artifacts to 2025.12

## 2.0.0-next.26

### Patch Changes

- 8e8d7f1: Add vector support to linting
- 808aa73: Updates grammar and semantic analysis to 2025.11

## 2.0.0-next.25

### Patch Changes

- b1e686e: adding support for the help command

## 2.0.0-next.24

### Patch Changes

- 8eacddd: Adds support for labels/reltypes in symbol table
- 3a29711: Update grammar and semantic analysis to version 2025.09
- b9c0e9d: Updates semantic analysis and grammar to 2025.10
- d77e8a1: Fixes "missing label/rel type" warnings for some special cases
- 7183c63: Fixes a bug in formatting when using preparser keywords in function/procedure namespaces

## 2.0.0-next.23

### Patch Changes

- c065d85: Updated grammar and semantic analysis to version 2025.08

## 2.0.0-next.22

### Minor Changes

- ed65ef3: Fixes handling of negative positions and syntaxchecker-exceptions

### Patch Changes

- 7538cfd: Wires the symbol table into the language support
- 039d1c5: Makes the semantic analysis work with partial queries
- 1ef063e: Updates grammar and semantic analysis to version 2025.07
- a38255f: Updates grammar and semantic analysis to version 2025.06

## 2.0.0-next.21

### Minor Changes

- 4b0ee37: New interface for formatQuery, support maxColumn option

## 2.0.0-next.20

### Patch Changes

- 013e4ff: Adds support for the access-mode console command to the grammar

## 2.0.0-next.19

### Patch Changes

- 88e4930: Fixes backticking of parameters and dbNames/aliases
- 5bfdac2: restructure packages as part of move to pnpm

## 2.0.0-next.18

### Patch Changes

- 1b971aa: adding support for :play command
- 07ac90f: adding semantic validation for missing paramters

## 2.0.0-next.17

### Minor Changes

- 1caab0c: Upgrades formatter from V1 -> V2

### Patch Changes

- bffbb19: Fix comment, QPP and pattern bugs in v1 formatter
- 826d922: Add `:style` cmd to command parser

## 2.0.0-next.16

### Patch Changes

- 68f55d4: Updates parser and semantic analysis to version 2025.02
- 6d00433: Bugfix for case-insensitivity of built-in functions
- c01b32a: Re-surfaces preparser errors

## 2.0.0-next.15

### Patch Changes

- 50cc73e: Adds errors when passing an invalid cypher version in query
- 5ef538d: Solves highlighting bug with multiline constructs embedded in the preparser
- b988d3b: Solves bug splitting commands which was breaking for queries just containing comments

## 2.0.0-next.14

### Patch Changes

- 8ec797d: Updates semantic error worker to use given cypher version
- 7aa9c3a: Adds hints to the error when using a procedure/function where the other would be appropriate
- 2be5469: Updates grammar and semantic analysis to version 2025.01.0
- 245fb6a: Automatically opens autocompletions after "YIELD "
- c587b81: Fixes bug using console commands as variables or labels
- 3f8b64f: Fixes bug reporting missing label / rel type when inside opposite pattern
- 043d766: Moves the syntax errors to the semantic analysis web worker
- 704d1c5: Adds autocompletions for CYPHER <version>

## 2.0.0-next.13

### Patch Changes

- 84a12fc: Added parsing of CYPHER <version> and CYPHER <optionName> = <value>
- d329252: Adds deprecation warning tags on deprecated functions/procedures
- b0e419e: Adds backticking when needed on autocompletions of aliases and database names

## 2.0.0-next.12

### Patch Changes

- 88fbe63: Modified backtick insertion to only happen when really necessary
- 22081b0: Adds autocompletions following YIELD in a procedure call
- 62ac442: Add support for sysinfo, welcome, connect, disconnect and server console commands

## 2.0.0-next.11

### Patch Changes

- bccf518: Fixes signature help bug with arguments that include a default value

## 2.0.0-next.10

### Patch Changes

- 8760c02: Adds backticking to labels, rel types and property names on auto-completions

## 2.0.0-next.9

### Patch Changes

- 2e72ac8: Adds errors for undeclared procedures / functions

## 2.0.0-next.8

### Patch Changes

- 05663bd: Fixes bug using non language keywords (EXPLAIN, PROFILE, etc) as symbolic names

## 2.0.0-next.7

### Patch Changes

- 3661e9d: Fixes database completions for CREATE ALIAS commands
- b76af58: Fixes bug in signature help of functions nested inside procedure calls
- 21699b7: Updates the semantic analysis module to use the antlr parser instead of the javaCC one
- 6afc0e3: Adds signature information on auto-completions
- 39b924d: Fixes bug in labels completion

## 2.0.0-next.6

### Patch Changes

- e92d8c7: Corrects bug with semantic analysis and List of non-numeric types

## 2.0.0-next.5

### Patch Changes

- 1f790d0: Adds auto-completion of usernames and roles

## 2.0.0-next.4

### Patch Changes

- Adds semantic analysis for procedures and functions

## 2.0.0-next.3

### Patch Changes

- 8cc77c6: Add support for console commands
- 1e210cb: Moves semantic analysis to a separate worker file
- f6d20b2: Adds signature help capabilities to the language support

## 2.0.0-next.2

### Patch Changes

- 17909e3: Improves speed of semantic analysis between 2x and 6x

## 2.0.0-next.1

### Patch Changes

- a790700: Fix issue where syntax highlighting crashes on create constraint query
- 08db455: Fix incorrect completions when identifier overlaps with keyword

## 2.0.0-next.0

### Major Changes

- 5819f6385: First alpha release of the new Neo4j's Cypher Language Support, including syntax highlighting, auto-completion and linting as features
