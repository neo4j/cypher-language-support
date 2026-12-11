# @neo4j-cypher/language-server

## 2.0.0-next.42

### Patch Changes

- afaa903: Update grammar and semantic analysis to 2026.12
- Updated dependencies [afaa903]
  - @neo4j-cypher/language-support@2.0.0-next.41
  - @neo4j-cypher/lint-worker@1.10.1-next.18
  - @neo4j-cypher/query-tools@2.0.0-next.41

## 2.0.0-next.41

### Patch Changes

- 613dfdc: Remove duplicate registration to syntax highlighting
- ea87989: Fix: Use internal dbschema for symbol fetch requests, rather than one sent in message
- 0b97f5f: Adds support for go-to-definition
- Updated dependencies [613dfdc]
- Updated dependencies [9cba15a]
- Updated dependencies [c63fdb7]
- Updated dependencies [20d5c8c]
- Updated dependencies [ea87989]
- Updated dependencies [ecc4d57]
- Updated dependencies [ea87989]
- Updated dependencies [71e158d]
- Updated dependencies [0b97f5f]
  - @neo4j-cypher/language-support@2.0.0-next.40
  - @neo4j-cypher/lint-worker@1.10.1-next.17
  - @neo4j-cypher/query-tools@2.0.0-next.40

## 2.0.0-next.40

### Patch Changes

- 8b991d6: Hover: Handle structured `HoverInfo` instead of recieving `Hover` from language-support
- Updated dependencies [b510128]
- Updated dependencies [8b991d6]
- Updated dependencies [b510128]
  - @neo4j-cypher/language-support@2.0.0-next.39
  - @neo4j-cypher/lint-worker@1.10.1-next.16
  - @neo4j-cypher/query-tools@2.0.0-next.39

## 2.0.0-next.39

### Minor Changes

- 1897def: Functions and procedures information on hover

### Patch Changes

- 321e370: Add hover on variables
- Updated dependencies [d3dbe10]
- Updated dependencies [1897def]
- Updated dependencies [321e370]
- Updated dependencies [2844ec4]
- Updated dependencies [b38430c]
  - @neo4j-cypher/language-support@2.0.0-next.38
  - @neo4j-cypher/lint-worker@1.10.1-next.15
  - @neo4j-cypher/query-tools@2.0.0-next.38

## 2.0.0-next.38

### Patch Changes

- ce3820b: Update grammar and semantic analysis to 2026.08
- Updated dependencies [ce3820b]
- Updated dependencies [6c863cd]
  - @neo4j-cypher/language-support@2.0.0-next.37
  - @neo4j-cypher/lint-worker@1.10.1-next.14
  - @neo4j-cypher/query-tools@2.0.0-next.37

## 2.0.0-next.37

### Patch Changes

- Updated dependencies [50f061e]
  - @neo4j-cypher/language-support@2.0.0-next.36
  - @neo4j-cypher/lint-worker@1.10.1-next.13
  - @neo4j-cypher/query-tools@2.0.0-next.36

## 2.0.0-next.36

### Patch Changes

- Updated dependencies [6866132]
  - @neo4j-cypher/language-support@2.0.0-next.35
  - @neo4j-cypher/lint-worker@1.10.1-next.12
  - @neo4j-cypher/query-tools@2.0.0-next.35

## 2.0.0-next.35

### Patch Changes

- Updated dependencies [2f8b52d]
  - @neo4j-cypher/language-support@2.0.0-next.34
  - @neo4j-cypher/lint-worker@1.10.1-next.11
  - @neo4j-cypher/query-tools@2.0.0-next.34

## 2.0.0-next.34

### Patch Changes

- 02df611: Hide parameter errors when disconnected
- Updated dependencies [02df611]
- Updated dependencies [e69ee30]
  - @neo4j-cypher/language-support@2.0.0-next.33
  - @neo4j-cypher/lint-worker@1.10.1-next.10
  - @neo4j-cypher/query-tools@2.0.0-next.33

## 2.0.0-next.33

### Patch Changes

- cd4ab49: Update grammar and semantic analysis to 2026.05
- Updated dependencies [cd4ab49]
- Updated dependencies [0b2d441]
  - @neo4j-cypher/language-support@2.0.0-next.32
  - @neo4j-cypher/lint-worker@1.10.1-next.9
  - @neo4j-cypher/query-tools@2.0.0-next.32

## 2.0.0-next.32

### Patch Changes

- 3b2faf5: Rewrite global parserWrapper for instantiated CypherLanguageService objects

  Breaking changes for direct consumers of `@neo4j-cypher/language-support`:

  - Removed export: `parserWrapper`. The same `ParsingResult` as `parserWrapper.parse` would yield can still be received by `createParsingResult` in `CypherLanguageService`. Instances of the new CypherLanguageService class provide helpers for linting/highlighting/completions/signature info where parsing is handled internally.
  - Renamed exports: `applySyntaxColouring` → `highlightSyntax`, `syntaxColouringLegend` → `syntaxHighlightingLegend`
  - `autocomplete()`, `lintCypherQuery()`, `highlightSyntax()`, and `getSignatureInfo()` now take an options object as the third parameter instead of positional args

- Updated dependencies [08f94af]
- Updated dependencies [0763d97]
- Updated dependencies [3b2faf5]
- Updated dependencies [ca1bba6]
  - @neo4j-cypher/language-support@2.0.0-next.31
  - @neo4j-cypher/lint-worker@1.10.1-next.8
  - @neo4j-cypher/query-tools@2.0.0-next.31

## 2.0.0-next.31

### Patch Changes

- b0170f9: Increase path segment completion triggering
- Updated dependencies [82f0c39]
- Updated dependencies [0e457d6]
- Updated dependencies [b0170f9]
- Updated dependencies [25fad16]
  - @neo4j-cypher/query-tools@2.0.0-next.30
  - @neo4j-cypher/language-support@2.0.0-next.30
  - @neo4j-cypher/lint-worker@1.10.1-next.7

## 2.0.0-next.30

### Patch Changes

- Updated dependencies [bfdc70e]
  - @neo4j-cypher/language-support@2.0.0-next.29
  - @neo4j-cypher/lint-worker@1.10.1-next.6
  - @neo4j-cypher/query-tools@2.0.0-next.29

## 2.0.0-next.29

### Patch Changes

- Updated dependencies [5df1435]
  - @neo4j-cypher/language-support@2.0.0-next.28
  - @neo4j-cypher/lint-worker@1.10.1-next.5
  - @neo4j-cypher/query-tools@2.0.0-next.28

## 2.0.0-next.28

### Patch Changes

- Updated dependencies [6a2a408]
- Updated dependencies [20b31b6]
- Updated dependencies [8c4d12d]
- Updated dependencies [68d92a8]
  - @neo4j-cypher/lint-worker@1.10.1-next.4
  - @neo4j-cypher/language-support@2.0.0-next.27
  - @neo4j-cypher/query-tools@2.0.0-next.27

## 2.0.0-next.27

### Patch Changes

- Updated dependencies [8e8d7f1]
- Updated dependencies [808aa73]
  - @neo4j-cypher/language-support@2.0.0-next.26
  - @neo4j-cypher/lint-worker@1.10.1-next.3
  - @neo4j-cypher/query-tools@2.0.0-next.26

## 2.0.0-next.26

### Patch Changes

- Updated dependencies [b1e686e]
  - @neo4j-cypher/language-support@2.0.0-next.25
  - @neo4j-cypher/lint-worker@1.10.1-next.2
  - @neo4j-cypher/query-tools@2.0.0-next.25

## 2.0.0-next.25

### Patch Changes

- 5fdc6dd: Fixes faulty worker termination on big queries
- Updated dependencies [246d60c]
- Updated dependencies [8eacddd]
- Updated dependencies [3a29711]
- Updated dependencies [b9c0e9d]
- Updated dependencies [d77e8a1]
- Updated dependencies [5fdc6dd]
- Updated dependencies [7183c63]
  - @neo4j-cypher/lint-worker@1.10.1-next.1
  - @neo4j-cypher/language-support@2.0.0-next.24
  - @neo4j-cypher/query-tools@2.0.0-next.24

## 2.0.0-next.24

### Patch Changes

- Updated dependencies [c065d85]
- Updated dependencies [045424b]
  - @neo4j-cypher/language-support@2.0.0-next.23
  - @neo4j-cypher/lint-worker@1.10.1-next.0
  - @neo4j-cypher/query-tools@2.0.0-next.23

## 2.0.0-next.23

### Minor Changes

- ed65ef3: Fixes handling of negative positions and syntaxchecker-exceptions
- c4f27c9: Adds support for server-versioned lint-workers

### Patch Changes

- c1fa91f: Adds support for manual linter switching
- Updated dependencies [ed65ef3]
- Updated dependencies [7538cfd]
- Updated dependencies [c4f27c9]
- Updated dependencies [c1fa91f]
- Updated dependencies [039d1c5]
- Updated dependencies [1ef063e]
- Updated dependencies [a38255f]
- Updated dependencies [c4f27c9]
  - @neo4j-cypher/language-support@2.0.0-next.22
  - @neo4j-cypher/query-tools@2.0.0-next.22
  - @neo4j-cypher/lint-worker@0.1.0-next.0

## 2.0.0-next.22

### Patch Changes

- Updated dependencies [4b0ee37]
  - @neo4j-cypher/language-support@2.0.0-next.21
  - @neo4j-cypher/lint-worker@2025.4.1-next.0
  - @neo4j-cypher/query-tools@2.0.0-next.21

## 2.0.0-next.21

### Patch Changes

- Updated dependencies [013e4ff]
  - @neo4j-cypher/language-support@2.0.0-next.20
  - @neo4j-cypher/query-tools@2.0.0-next.20

## 2.0.0-next.20

### Patch Changes

- 5bfdac2: restructure packages as part of move to pnpm
- Updated dependencies [88e4930]
- Updated dependencies [5bfdac2]
  - @neo4j-cypher/language-support@2.0.0-next.19
  - @neo4j-cypher/query-tools@2.0.0-next.19

## 2.0.0-next.19

### Patch Changes

- Updated dependencies [1b971aa]
- Updated dependencies [07ac90f]
  - @neo4j-cypher/language-support@2.0.0-next.18

## 2.0.0-next.18

### Patch Changes

- Updated dependencies [bffbb19]
- Updated dependencies [826d922]
- Updated dependencies [1caab0c]
  - @neo4j-cypher/language-support@2.0.0-next.17

## 2.0.0-next.17

### Patch Changes

- Updated dependencies [68f55d4]
- Updated dependencies [6d00433]
- Updated dependencies [c01b32a]
  - @neo4j-cypher/language-support@2.0.0-next.16

## 2.0.0-next.16

### Patch Changes

- Updated dependencies [50cc73e]
- Updated dependencies [5ef538d]
- Updated dependencies [b988d3b]
  - @neo4j-cypher/language-support@2.0.0-next.15

## 2.0.0-next.15

### Patch Changes

- 245fb6a: Automatically opens autocompletions after "YIELD "
- Updated dependencies [8ec797d]
- Updated dependencies [7aa9c3a]
- Updated dependencies [2be5469]
- Updated dependencies [245fb6a]
- Updated dependencies [c587b81]
- Updated dependencies [3f8b64f]
- Updated dependencies [043d766]
- Updated dependencies [704d1c5]
  - @neo4j-cypher/language-support@2.0.0-next.14

## 2.0.0-next.14

### Patch Changes

- Updated dependencies [84a12fc]
- Updated dependencies [d329252]
- Updated dependencies [b0e419e]
  - @neo4j-cypher/language-support@2.0.0-next.13

## 2.0.0-next.13

### Patch Changes

- Updated dependencies [88fbe63]
- Updated dependencies [22081b0]
- Updated dependencies [62ac442]
  - @neo4j-cypher/language-support@2.0.0-next.12

## 2.0.0-next.12

### Patch Changes

- d85c1e0: Fixes bug with auto-completions
- Updated dependencies [bccf518]
  - @neo4j-cypher/language-support@2.0.0-next.11

## 2.0.0-next.11

### Patch Changes

- Updated dependencies [8760c02]
  - @neo4j-cypher/language-support@2.0.0-next.10

## 2.0.0-next.10

### Patch Changes

- Updated dependencies [2e72ac8]
  - @neo4j-cypher/language-support@2.0.0-next.9

## 2.0.0-next.9

### Patch Changes

- Updated dependencies [05663bd]
  - @neo4j-cypher/language-support@2.0.0-next.8

## 2.0.0-next.8

### Patch Changes

- Updated dependencies [3661e9d]
- Updated dependencies [b76af58]
- Updated dependencies [21699b7]
- Updated dependencies [6afc0e3]
- Updated dependencies [39b924d]
  - @neo4j-cypher/language-support@2.0.0-next.7

## 2.0.0-next.7

### Patch Changes

- Updated dependencies [e92d8c7]
  - @neo4j-cypher/language-support@2.0.0-next.6

## 2.0.0-next.6

### Patch Changes

- Updated dependencies [1f790d0]
  - @neo4j-cypher/language-support@2.0.0-next.5

## 2.0.0-next.5

### Patch Changes

- Updated dependencies
  - @neo4j-cypher/language-support@2.0.0-next.4

## 2.0.0-next.4

### Patch Changes

- 8cc77c6: Add support for console commands
- 1e210cb: Moves semantic analysis to a separate worker file
- Updated dependencies [8cc77c6]
- Updated dependencies [1e210cb]
- Updated dependencies [f6d20b2]
  - @neo4j-cypher/language-support@2.0.0-next.3

## 2.0.0-next.3

### Patch Changes

- Updated dependencies [17909e3]
  - @neo4j-cypher/language-support@2.0.0-next.2

## 2.0.0-next.2

### Patch Changes

- Updated dependencies [a790700]
- Updated dependencies [08db455]
  - @neo4j-cypher/language-support@2.0.0-next.1

## 2.0.0-next.1

### Patch Changes

- Makes language server executable with npx

## 2.0.0-next.0

### Major Changes

- 5819f6385: First alpha release of the new Neo4j's Cypher Language Support, including syntax highlighting, auto-completion and linting as features

### Patch Changes

- Updated dependencies [5819f6385]
  - @neo4j-cypher/language-support@2.0.0-next.0
  - @neo4j-cypher/query-tools@2.0.0-next.0
