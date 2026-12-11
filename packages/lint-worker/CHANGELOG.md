# @neo4j-cypher/lint-worker

## 1.10.1-next.18

### Patch Changes

- afaa903: Update grammar and semantic analysis to 2026.12
- Updated dependencies [afaa903]
  - @neo4j-cypher/language-support@2.0.0-next.41

## 1.10.1-next.17

### Patch Changes

- c63fdb7: Fix Regex susceptible of ReDoS attacks
- 20d5c8c: Fix linter crashing on firefox with "Worker is terminated"
- ecc4d57: Update grammar and semantic analysis to 2026.11
- Updated dependencies [613dfdc]
- Updated dependencies [9cba15a]
- Updated dependencies [20d5c8c]
- Updated dependencies [ea87989]
- Updated dependencies [ecc4d57]
- Updated dependencies [ea87989]
- Updated dependencies [0b97f5f]
  - @neo4j-cypher/language-support@2.0.0-next.40

## 1.10.1-next.16

### Patch Changes

- b510128: Update grammar and semantic analysis to 2026.10
- b510128: Add fallback when transpiled linter produces errors with faulty positions
- Updated dependencies [b510128]
- Updated dependencies [8b991d6]
- Updated dependencies [b510128]
  - @neo4j-cypher/language-support@2.0.0-next.39

## 1.10.1-next.15

### Patch Changes

- b38430c: Update grammar and semantic analysis to 2026.09
- Updated dependencies [d3dbe10]
- Updated dependencies [1897def]
- Updated dependencies [321e370]
- Updated dependencies [2844ec4]
- Updated dependencies [b38430c]
  - @neo4j-cypher/language-support@2.0.0-next.38

## 1.10.1-next.14

### Patch Changes

- ce3820b: Update grammar and semantic analysis to 2026.08
- Updated dependencies [ce3820b]
- Updated dependencies [6c863cd]
  - @neo4j-cypher/language-support@2.0.0-next.37

## 1.10.1-next.13

### Patch Changes

- 50f061e: Fix Group By linting
- Updated dependencies [50f061e]
  - @neo4j-cypher/language-support@2.0.0-next.36
  - @neo4j-cypher/query-tools@2.0.0-next.36

## 1.10.1-next.12

### Patch Changes

- 6866132: Update grammar and semantic analysis to 2026.07
- Updated dependencies [6866132]
  - @neo4j-cypher/language-support@2.0.0-next.35
  - @neo4j-cypher/query-tools@2.0.0-next.35

## 1.10.1-next.11

### Patch Changes

- Updated dependencies [2f8b52d]
  - @neo4j-cypher/language-support@2.0.0-next.34
  - @neo4j-cypher/query-tools@2.0.0-next.34

## 1.10.1-next.10

### Patch Changes

- e69ee30: Update grammar and semantic analysis to 2026.06
- Updated dependencies [02df611]
- Updated dependencies [e69ee30]
  - @neo4j-cypher/language-support@2.0.0-next.33
  - @neo4j-cypher/query-tools@2.0.0-next.33

## 1.10.1-next.9

### Patch Changes

- cd4ab49: Update grammar and semantic analysis to 2026.05
- Updated dependencies [cd4ab49]
- Updated dependencies [0b2d441]
  - @neo4j-cypher/language-support@2.0.0-next.32
  - @neo4j-cypher/query-tools@2.0.0-next.32

## 1.10.1-next.8

### Patch Changes

- 3b2faf5: Rewrite global parserWrapper for instantiated CypherLanguageService objects

  Breaking changes for direct consumers of `@neo4j-cypher/language-support`:

  - Removed export: `parserWrapper`. The same `ParsingResult` as `parserWrapper.parse` would yield can still be received by `createParsingResult` in `CypherLanguageService`. Instances of the new CypherLanguageService class provide helpers for linting/highlighting/completions/signature info where parsing is handled internally.
  - Renamed exports: `applySyntaxColouring` → `highlightSyntax`, `syntaxColouringLegend` → `syntaxHighlightingLegend`
  - `autocomplete()`, `lintCypherQuery()`, `highlightSyntax()`, and `getSignatureInfo()` now take an options object as the third parameter instead of positional args

- ca1bba6: Update grammar and semantic analysis to 2026.04
- Updated dependencies [08f94af]
- Updated dependencies [0763d97]
- Updated dependencies [3b2faf5]
- Updated dependencies [ca1bba6]
  - @neo4j-cypher/language-support@2.0.0-next.31
  - @neo4j-cypher/query-tools@2.0.0-next.31

## 1.10.1-next.7

### Patch Changes

- 0e457d6: Updates grammar and semantic analysis to 2026.03
- Updated dependencies [82f0c39]
- Updated dependencies [0e457d6]
- Updated dependencies [b0170f9]
- Updated dependencies [25fad16]
  - @neo4j-cypher/query-tools@2.0.0-next.30
  - @neo4j-cypher/language-support@2.0.0-next.30

## 1.10.1-next.6

### Patch Changes

- Updated dependencies [bfdc70e]
  - @neo4j-cypher/language-support@2.0.0-next.29
  - @neo4j-cypher/query-tools@2.0.0-next.29

## 1.10.1-next.5

### Patch Changes

- 5df1435: Updates grammar and semantic analysis to 2026.01
- Updated dependencies [5df1435]
  - @neo4j-cypher/language-support@2.0.0-next.28
  - @neo4j-cypher/query-tools@2.0.0-next.28

## 1.10.1-next.4

### Patch Changes

- 6a2a408: Fix aura linter version
- 68d92a8: Updates dev artifacts to 2025.12
- Updated dependencies [20b31b6]
- Updated dependencies [8c4d12d]
- Updated dependencies [68d92a8]
  - @neo4j-cypher/language-support@2.0.0-next.27
  - @neo4j-cypher/query-tools@2.0.0-next.27

## 1.10.1-next.3

### Patch Changes

- 8e8d7f1: Add vector support to linting
- 808aa73: Updates grammar and semantic analysis to 2025.11
- Updated dependencies [8e8d7f1]
- Updated dependencies [808aa73]
  - @neo4j-cypher/language-support@2.0.0-next.26
  - @neo4j-cypher/query-tools@2.0.0-next.26

## 1.10.1-next.2

### Patch Changes

- Updated dependencies [b1e686e]
  - @neo4j-cypher/language-support@2.0.0-next.25
  - @neo4j-cypher/query-tools@2.0.0-next.25

## 1.10.1-next.1

### Patch Changes

- 246d60c: Fixes bug when switching to linters with new npm version scheme
- 3a29711: Update grammar and semantic analysis to version 2025.09
- b9c0e9d: Updates semantic analysis and grammar to 2025.10
- 5fdc6dd: Fixes faulty worker termination on big queries
- Updated dependencies [8eacddd]
- Updated dependencies [3a29711]
- Updated dependencies [b9c0e9d]
- Updated dependencies [d77e8a1]
- Updated dependencies [7183c63]
  - @neo4j-cypher/language-support@2.0.0-next.24
  - @neo4j-cypher/query-tools@2.0.0-next.24

## 1.10.1-next.0

### Patch Changes

- c065d85: Updated grammar and semantic analysis to version 2025.08
- Updated dependencies [c065d85]
- Updated dependencies [045424b]
  - @neo4j-cypher/language-support@2.0.0-next.23
  - @neo4j-cypher/query-tools@2.0.0-next.23

## 0.1.0-next.0

### Minor Changes

- c4f27c9: Adds support for server-versioned lint-workers

### Patch Changes

- c1fa91f: Adds support for manual linter switching
- Updated dependencies [ed65ef3]
- Updated dependencies [7538cfd]
- Updated dependencies [c4f27c9]
- Updated dependencies [039d1c5]
- Updated dependencies [1ef063e]
- Updated dependencies [a38255f]
  - @neo4j-cypher/language-support@2.0.0-next.22
  - @neo4j-cypher/query-tools@2.0.0-next.22

## 2025.4.1-next.0

### Patch Changes

- Updated dependencies [4b0ee37]
  - @neo4j-cypher/language-support@2.0.0-next.21
