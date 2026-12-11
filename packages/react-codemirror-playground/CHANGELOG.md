# @neo4j-cypher/react-codemirror-playground

## 2.0.0-next.44

### Patch Changes

- afaa903: Update grammar and semantic analysis to 2026.12
- Updated dependencies [afaa903]
  - @neo4j-cypher/language-support@2.0.0-next.41
  - @neo4j-cypher/react-codemirror@2.0.0-next.44

## 2.0.0-next.43

### Patch Changes

- ee9e00f: Upgrade to react 19
- ecc4d57: Update grammar and semantic analysis to 2026.11
- Updated dependencies [ee9e00f]
- Updated dependencies [613dfdc]
- Updated dependencies [7b40237]
- Updated dependencies [9cba15a]
- Updated dependencies [20d5c8c]
- Updated dependencies [ea87989]
- Updated dependencies [ecc4d57]
- Updated dependencies [ea87989]
- Updated dependencies [adf380a]
- Updated dependencies [0b97f5f]
  - @neo4j-cypher/react-codemirror@2.0.0-next.43
  - @neo4j-cypher/language-support@2.0.0-next.40

## 2.0.0-next.42

### Patch Changes

- 8b991d6: Support function/procedure/variable hover in codemirror
  In re-exported language support: Hover - Return structured `hoverInfo` instead of vscode-languageserver-types `Hover`. Breaking for dependants
- Updated dependencies [8b991d6]
- Updated dependencies [b510128]
- Updated dependencies [a42578c]
- Updated dependencies [8ed272e]
- Updated dependencies [8b991d6]
- Updated dependencies [b510128]
  - @neo4j-cypher/react-codemirror@2.0.0-next.42
  - @neo4j-cypher/language-support@2.0.0-next.39

## 2.0.0-next.41

### Patch Changes

- 5f11dd8: Fix vite bundling bug on prism after vite v8 update
- f0f28db: Update vite to v8 and bump playwright
- b38430c: Update grammar and semantic analysis to 2026.09
- Updated dependencies [d3dbe10]
- Updated dependencies [c2d5648]
- Updated dependencies [1897def]
- Updated dependencies [b2432d3]
- Updated dependencies [5f11dd8]
- Updated dependencies [321e370]
- Updated dependencies [2844ec4]
- Updated dependencies [f0f28db]
- Updated dependencies [b38430c]
  - @neo4j-cypher/language-support@2.0.0-next.38
  - @neo4j-cypher/react-codemirror@2.0.0-next.41

## 2.0.0-next.40

### Patch Changes

- 0ddd727: wrap placeholder around editor actions
- ce3820b: Update grammar and semantic analysis to 2026.08
- Updated dependencies [0ddd727]
- Updated dependencies [ce3820b]
- Updated dependencies [9266800]
- Updated dependencies [6c863cd]
  - @neo4j-cypher/react-codemirror@2.0.0-next.40
  - @neo4j-cypher/language-support@2.0.0-next.37

## 2.0.0-next.39

### Patch Changes

- Updated dependencies [50f061e]
  - @neo4j-cypher/language-support@2.0.0-next.36
  - @neo4j-cypher/react-codemirror@2.0.0-next.39

## 2.0.0-next.38

### Patch Changes

- Updated dependencies [6866132]
- Updated dependencies [9c65003]
  - @neo4j-cypher/language-support@2.0.0-next.35
  - @neo4j-cypher/react-codemirror@2.0.0-next.38

## 2.0.0-next.37

### Patch Changes

- b616748: Add diff view to the Cypher editor using @codemirror/merge
- Updated dependencies [b616748]
- Updated dependencies [2f8b52d]
  - @neo4j-cypher/react-codemirror@2.0.0-next.37
  - @neo4j-cypher/language-support@2.0.0-next.34

## 2.0.0-next.36

### Patch Changes

- 2d5fa77: Add `inlinePanel` prop to `CypherEditor` for rendering a host-controlled panel as a block widget inside the editor.
- Updated dependencies [2d5fa77]
- Updated dependencies [02df611]
- Updated dependencies [e69ee30]
  - @neo4j-cypher/react-codemirror@2.0.0-next.36
  - @neo4j-cypher/language-support@2.0.0-next.33

## 2.0.0-next.35

### Patch Changes

- cd4ab49: Update grammar and semantic analysis to 2026.05
- Updated dependencies [cd4ab49]
- Updated dependencies [0b2d441]
  - @neo4j-cypher/language-support@2.0.0-next.32
  - @neo4j-cypher/react-codemirror@2.0.0-next.35

## 2.0.0-next.34

### Patch Changes

- 3b2faf5: Rewrite global parserWrapper for instantiated CypherLanguageService objects

  Breaking changes for direct consumers of `@neo4j-cypher/language-support`:

  - Removed export: `parserWrapper`. The same `ParsingResult` as `parserWrapper.parse` would yield can still be received by `createParsingResult` in `CypherLanguageService`. Instances of the new CypherLanguageService class provide helpers for linting/highlighting/completions/signature info where parsing is handled internally.
  - Renamed exports: `applySyntaxColouring` → `highlightSyntax`, `syntaxColouringLegend` → `syntaxHighlightingLegend`
  - `autocomplete()`, `lintCypherQuery()`, `highlightSyntax()`, and `getSignatureInfo()` now take an options object as the third parameter instead of positional args

- Updated dependencies [08f94af]
- Updated dependencies [3b2faf5]
- Updated dependencies [0763d97]
- Updated dependencies [3b2faf5]
- Updated dependencies [ca1bba6]
  - @neo4j-cypher/language-support@2.0.0-next.31
  - @neo4j-cypher/react-codemirror@2.0.0-next.34

## 2.0.0-next.33

### Patch Changes

- Updated dependencies [0e457d6]
- Updated dependencies [b0170f9]
- Updated dependencies [25fad16]
  - @neo4j-cypher/language-support@2.0.0-next.30
  - @neo4j-cypher/react-codemirror@2.0.0-next.33

## 2.0.0-next.32

### Patch Changes

- Updated dependencies [bfdc70e]
  - @neo4j-cypher/language-support@2.0.0-next.29
  - @neo4j-cypher/react-codemirror@2.0.0-next.32

## 2.0.0-next.31

### Patch Changes

- Updated dependencies [5df1435]
  - @neo4j-cypher/language-support@2.0.0-next.28
  - @neo4j-cypher/react-codemirror@2.0.0-next.31

## 2.0.0-next.30

### Patch Changes

- Updated dependencies [20b31b6]
- Updated dependencies [68d92a8]
  - @neo4j-cypher/language-support@2.0.0-next.27
  - @neo4j-cypher/react-codemirror@2.0.0-next.30

## 2.0.0-next.29

### Patch Changes

- Updated dependencies [8e8d7f1]
- Updated dependencies [808aa73]
  - @neo4j-cypher/language-support@2.0.0-next.26
  - @neo4j-cypher/react-codemirror@2.0.0-next.29

## 2.0.0-next.28

### Patch Changes

- Updated dependencies [b1e686e]
  - @neo4j-cypher/language-support@2.0.0-next.25
  - @neo4j-cypher/react-codemirror@2.0.0-next.28

## 2.0.0-next.27

### Patch Changes

- Updated dependencies [8eacddd]
- Updated dependencies [86f5c55]
- Updated dependencies [3a29711]
- Updated dependencies [b9c0e9d]
- Updated dependencies [d77e8a1]
- Updated dependencies [5fdc6dd]
- Updated dependencies [7183c63]
  - @neo4j-cypher/language-support@2.0.0-next.24
  - @neo4j-cypher/react-codemirror@2.0.0-next.27

## 2.0.0-next.26

### Patch Changes

- Updated dependencies [c065d85]
  - @neo4j-cypher/language-support@2.0.0-next.23
  - @neo4j-cypher/react-codemirror@2.0.0-next.26

## 2.0.0-next.25

### Patch Changes

- Updated dependencies [ed65ef3]
- Updated dependencies [7538cfd]
- Updated dependencies [039d1c5]
- Updated dependencies [1ef063e]
- Updated dependencies [a38255f]
- Updated dependencies [d99368c]
  - @neo4j-cypher/language-support@2.0.0-next.22
  - @neo4j-cypher/react-codemirror@2.0.0-next.25

## 2.0.0-next.24

### Patch Changes

- Updated dependencies [8b03317]
- Updated dependencies [4b0ee37]
  - @neo4j-cypher/react-codemirror@2.0.0-next.24
  - @neo4j-cypher/language-support@2.0.0-next.21

## 2.0.0-next.23

### Patch Changes

- Updated dependencies [013e4ff]
  - @neo4j-cypher/language-support@2.0.0-next.20
  - @neo4j-cypher/react-codemirror@2.0.0-next.23

## 2.0.0-next.22

### Patch Changes

- 5bfdac2: restructure packages as part of move to pnpm
- Updated dependencies [88e4930]
- Updated dependencies [5bfdac2]
  - @neo4j-cypher/language-support@2.0.0-next.19
  - @neo4j-cypher/react-codemirror@2.0.0-next.22

## 2.0.0-next.21

### Patch Changes

- Updated dependencies [1b971aa]
- Updated dependencies [07ac90f]
  - @neo4j-cypher/language-support@2.0.0-next.18
  - @neo4j-cypher/react-codemirror@2.0.0-next.21

## 2.0.0-next.20

### Patch Changes

- Updated dependencies [bffbb19]
- Updated dependencies [826d922]
- Updated dependencies [1caab0c]
  - @neo4j-cypher/language-support@2.0.0-next.17
  - @neo4j-cypher/react-codemirror@2.0.0-next.20

## 2.0.0-next.19

### Patch Changes

- Updated dependencies [68f55d4]
- Updated dependencies [a3e3e50]
- Updated dependencies [6d00433]
- Updated dependencies [c01b32a]
  - @neo4j-cypher/language-support@2.0.0-next.16
  - @neo4j-cypher/react-codemirror@2.0.0-next.19

## 2.0.0-next.18

### Patch Changes

- Updated dependencies [50cc73e]
- Updated dependencies [5ef538d]
- Updated dependencies [b988d3b]
  - @neo4j-cypher/language-support@2.0.0-next.15
  - @neo4j-cypher/react-codemirror@2.0.0-next.18

## 2.0.0-next.17

### Patch Changes

- Updated dependencies [8ec797d]
- Updated dependencies [7aa9c3a]
- Updated dependencies [2be5469]
- Updated dependencies [245fb6a]
- Updated dependencies [c587b81]
- Updated dependencies [3f8b64f]
- Updated dependencies [043d766]
- Updated dependencies [704d1c5]
  - @neo4j-cypher/language-support@2.0.0-next.14
  - @neo4j-cypher/react-codemirror@2.0.0-next.17

## 2.0.0-next.16

### Patch Changes

- Updated dependencies [84a12fc]
- Updated dependencies [d329252]
- Updated dependencies [b0e419e]
  - @neo4j-cypher/language-support@2.0.0-next.13
  - @neo4j-cypher/react-codemirror@2.0.0-next.16

## 2.0.0-next.15

### Patch Changes

- Updated dependencies [adc5b64]
- Updated dependencies [88fbe63]
- Updated dependencies [22081b0]
- Updated dependencies [62ac442]
  - @neo4j-cypher/react-codemirror@2.0.0-next.15
  - @neo4j-cypher/language-support@2.0.0-next.12

## 2.0.0-next.14

### Patch Changes

- Updated dependencies [bccf518]
- Updated dependencies [d85c1e0]
  - @neo4j-cypher/language-support@2.0.0-next.11
  - @neo4j-cypher/react-codemirror@2.0.0-next.14

## 2.0.0-next.13

### Patch Changes

- Updated dependencies [8760c02]
  - @neo4j-cypher/language-support@2.0.0-next.10
  - @neo4j-cypher/react-codemirror@2.0.0-next.13

## 2.0.0-next.12

### Patch Changes

- Updated dependencies [2e72ac8]
- Updated dependencies [dcbe67d]
- Updated dependencies [e9621c8]
  - @neo4j-cypher/language-support@2.0.0-next.9
  - @neo4j-cypher/react-codemirror@2.0.0-next.12

## 2.0.0-next.11

### Patch Changes

- Updated dependencies [05663bd]
  - @neo4j-cypher/language-support@2.0.0-next.8
  - @neo4j-cypher/react-codemirror@2.0.0-next.11

## 2.0.0-next.10

### Patch Changes

- Updated dependencies [bb7e9d3]
  - @neo4j-cypher/react-codemirror@2.0.0-next.10

## 2.0.0-next.9

### Patch Changes

- 09dfae2: Add an ariaLabel prop to CypherEditor
- 7154e94: Fix bug causing debouncing to override value
- Updated dependencies [fbd5f7e]
- Updated dependencies [3661e9d]
- Updated dependencies [09dfae2]
- Updated dependencies [7154e94]
- Updated dependencies [b76af58]
- Updated dependencies [21699b7]
- Updated dependencies [62c152f]
- Updated dependencies [6afc0e3]
- Updated dependencies [39b924d]
- Updated dependencies [cbfc75e]
- Updated dependencies [04ae35e]
  - @neo4j-cypher/react-codemirror@2.0.0-next.9
  - @neo4j-cypher/language-support@2.0.0-next.7

## 2.0.0-next.8

### Patch Changes

- Updated dependencies [6cc9022]
- Updated dependencies [e92d8c7]
  - @neo4j-cypher/react-codemirror@2.0.0-next.8
  - @neo4j-cypher/language-support@2.0.0-next.6

## 2.0.0-next.7

### Patch Changes

- Updated dependencies [1f790d0]
  - @neo4j-cypher/language-support@2.0.0-next.5
  - @neo4j-cypher/react-codemirror@2.0.0-next.7

## 2.0.0-next.6

### Patch Changes

- Updated dependencies
  - @neo4j-cypher/language-support@2.0.0-next.4
  - @neo4j-cypher/react-codemirror@2.0.0-next.6

## 2.0.0-next.5

### Patch Changes

- 1e210cb: Moves semantic analysis to a separate worker file
- Updated dependencies [8cc77c6]
- Updated dependencies [1e210cb]
- Updated dependencies [f6d20b2]
  - @neo4j-cypher/language-support@2.0.0-next.3
  - @neo4j-cypher/react-codemirror@2.0.0-next.5

## 2.0.0-next.4

### Patch Changes

- Updated dependencies [8de605b]
- Updated dependencies [17909e3]
  - @neo4j-cypher/react-codemirror@2.0.0-next.4
  - @neo4j-cypher/language-support@2.0.0-next.2

## 2.0.0-next.3

### Patch Changes

- Updated dependencies [a790700]
- Updated dependencies [08db455]
  - @neo4j-cypher/language-support@2.0.0-next.1
  - @neo4j-cypher/react-codemirror@2.0.0-next.3

## 2.0.0-next.2

### Patch Changes

- Updated dependencies [3866e43]
  - @neo4j-cypher/react-codemirror@2.0.0-next.2

## 2.0.0-next.1

### Patch Changes

- Fix incorrect exports
- Updated dependencies
  - @neo4j-cypher/react-codemirror@2.0.0-next.1

## 2.0.0-next.0

### Major Changes

- 5819f6385: First alpha release of the new Neo4j's Cypher Language Support, including syntax highlighting, auto-completion and linting as features

### Patch Changes

- Updated dependencies [5819f6385]
  - @neo4j-cypher/language-support@2.0.0-next.0
  - @neo4j-cypher/react-codemirror@2.0.0-next.0
