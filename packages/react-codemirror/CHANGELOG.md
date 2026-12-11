# @neo4j-cypher/react-codemirror

## 2.0.0-next.44

### Patch Changes

- Updated dependencies [afaa903]
  - @neo4j-cypher/language-support@2.0.0-next.41
  - @neo4j-cypher/lint-worker@1.10.1-next.18

## 2.0.0-next.43

### Patch Changes

- ee9e00f: Upgrade to react 19
- 7b40237: Add go-to-definition support to codemirror at ctrl+click and F12. Move "add additional cursor" to alt+click, and "box select" to alt+shift+drag in order to avoid collisions
- ecc4d57: Update grammar and semantic analysis to 2026.11
- adf380a: Fix crash when ctrl+hover on symbol with go-to-definition while changing document
- Updated dependencies [613dfdc]
- Updated dependencies [9cba15a]
- Updated dependencies [c63fdb7]
- Updated dependencies [20d5c8c]
- Updated dependencies [ea87989]
- Updated dependencies [ecc4d57]
- Updated dependencies [ea87989]
- Updated dependencies [0b97f5f]
  - @neo4j-cypher/language-support@2.0.0-next.40
  - @neo4j-cypher/lint-worker@1.10.1-next.17

## 2.0.0-next.42

### Patch Changes

- 8b991d6: Support function/procedure/variable hover in codemirror
  In re-exported language support: Hover - Return structured `hoverInfo` instead of vscode-languageserver-types `Hover`. Breaking for dependants
- a42578c: Make signature help use same highlighting as hover signature.
- 8ed272e: Adds a `contentAttributes` prop to the CypherEditor component to set extra attributes (e.g. `aria-invalid`, `aria-describedby`) on the editable content element
- Updated dependencies [b510128]
- Updated dependencies [8b991d6]
- Updated dependencies [b510128]
  - @neo4j-cypher/language-support@2.0.0-next.39
  - @neo4j-cypher/lint-worker@1.10.1-next.16

## 2.0.0-next.41

### Minor Changes

- 2844ec4: Modify exports for api stability in language-support. Adds "forgotten exports" and most importantly (possibly breaking for dependants) removes export of generated antlr classes (or functions referencing these) - namely "parse", "createParsingResult" and full exports of generated Lexer/Parser files. Exported language support methods for linting, formatting etc no longer take optional "ParsingResult". Antlr grammar is now exported as .g4 files instead - see readme for instructions on how to generate parser/lexer.

### Patch Changes

- c2d5648: Center `editorActions` on the editor's first line instead of aligning them with its top
- b2432d3: Keep the editor action in the editor's top-right corner when an inline panel or the deleted lines of a diff render above the first line
- 5f11dd8: Fix vite bundling bug on prism after vite v8 update
- f0f28db: Update vite to v8 and bump playwright
- Updated dependencies [d3dbe10]
- Updated dependencies [1897def]
- Updated dependencies [321e370]
- Updated dependencies [2844ec4]
- Updated dependencies [b38430c]
  - @neo4j-cypher/language-support@2.0.0-next.38
  - @neo4j-cypher/lint-worker@1.10.1-next.15

## 2.0.0-next.40

### Minor Changes

- 0ddd727: wrap placeholder around editor actions
- 9266800: normalize CRLF line endings

### Patch Changes

- ce3820b: Update grammar and semantic analysis to 2026.08
- Updated dependencies [ce3820b]
- Updated dependencies [6c863cd]
  - @neo4j-cypher/language-support@2.0.0-next.37
  - @neo4j-cypher/lint-worker@1.10.1-next.14

## 2.0.0-next.39

### Patch Changes

- Updated dependencies [50f061e]
  - @neo4j-cypher/language-support@2.0.0-next.36
  - @neo4j-cypher/lint-worker@1.10.1-next.13

## 2.0.0-next.38

### Patch Changes

- 6866132: Update grammar and semantic analysis to 2026.07
- 9c65003: Declares `react-dom` as a peer dependency, since `CypherEditor` now imports `createPortal` from it to render the editor action buttons overlay
- Updated dependencies [6866132]
  - @neo4j-cypher/language-support@2.0.0-next.35
  - @neo4j-cypher/lint-worker@1.10.1-next.12

## 2.0.0-next.37

### Patch Changes

- b616748: Add diff view to the Cypher editor using @codemirror/merge
- Updated dependencies [2f8b52d]
  - @neo4j-cypher/language-support@2.0.0-next.34
  - @neo4j-cypher/lint-worker@1.10.1-next.11

## 2.0.0-next.36

### Patch Changes

- 2d5fa77: Add `inlinePanel` prop to `CypherEditor` for rendering a host-controlled panel as a block widget inside the editor.
- 02df611: Hide parameter errors when disconnected
- Updated dependencies [02df611]
- Updated dependencies [e69ee30]
  - @neo4j-cypher/language-support@2.0.0-next.33
  - @neo4j-cypher/lint-worker@1.10.1-next.10

## 2.0.0-next.35

### Patch Changes

- cd4ab49: Update grammar and semantic analysis to 2026.05
- Updated dependencies [cd4ab49]
- Updated dependencies [0b2d441]
  - @neo4j-cypher/language-support@2.0.0-next.32
  - @neo4j-cypher/lint-worker@1.10.1-next.9

## 2.0.0-next.34

### Patch Changes

- 3b2faf5: Rewrite global parserWrapper to instantiated languageService and add symbol fetching to react-codemirror
- Updated dependencies [08f94af]
- Updated dependencies [0763d97]
- Updated dependencies [3b2faf5]
- Updated dependencies [ca1bba6]
  - @neo4j-cypher/language-support@2.0.0-next.31
  - @neo4j-cypher/lint-worker@1.10.1-next.8

## 2.0.0-next.33

### Patch Changes

- Updated dependencies [0e457d6]
- Updated dependencies [b0170f9]
- Updated dependencies [25fad16]
  - @neo4j-cypher/language-support@2.0.0-next.30
  - @neo4j-cypher/lint-worker@1.10.1-next.7

## 2.0.0-next.32

### Patch Changes

- Updated dependencies [bfdc70e]
  - @neo4j-cypher/language-support@2.0.0-next.29
  - @neo4j-cypher/lint-worker@1.10.1-next.6

## 2.0.0-next.31

### Patch Changes

- Updated dependencies [5df1435]
  - @neo4j-cypher/language-support@2.0.0-next.28
  - @neo4j-cypher/lint-worker@1.10.1-next.5

## 2.0.0-next.30

### Patch Changes

- Updated dependencies [6a2a408]
- Updated dependencies [20b31b6]
- Updated dependencies [68d92a8]
  - @neo4j-cypher/lint-worker@1.10.1-next.4
  - @neo4j-cypher/language-support@2.0.0-next.27

## 2.0.0-next.29

### Patch Changes

- Updated dependencies [8e8d7f1]
- Updated dependencies [808aa73]
  - @neo4j-cypher/language-support@2.0.0-next.26
  - @neo4j-cypher/lint-worker@1.10.1-next.3

## 2.0.0-next.28

### Patch Changes

- Updated dependencies [b1e686e]
  - @neo4j-cypher/language-support@2.0.0-next.25
  - @neo4j-cypher/lint-worker@1.10.1-next.2

## 2.0.0-next.27

### Patch Changes

- 86f5c55: adding rich clipboard copier to codemirror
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

## 2.0.0-next.26

### Patch Changes

- Updated dependencies [c065d85]
  - @neo4j-cypher/language-support@2.0.0-next.23
  - @neo4j-cypher/lint-worker@1.10.1-next.0

## 2.0.0-next.25

### Patch Changes

- d99368c: Ensures CRLF newlines are handled when setting editor value
- Updated dependencies [ed65ef3]
- Updated dependencies [7538cfd]
- Updated dependencies [c1fa91f]
- Updated dependencies [039d1c5]
- Updated dependencies [1ef063e]
- Updated dependencies [a38255f]
- Updated dependencies [c4f27c9]
  - @neo4j-cypher/language-support@2.0.0-next.22
  - @neo4j-cypher/lint-worker@0.1.0-next.0

## 2.0.0-next.24

### Patch Changes

- 8b03317: resetting z index for cm panels
- Updated dependencies [4b0ee37]
  - @neo4j-cypher/language-support@2.0.0-next.21
  - @neo4j-cypher/lint-worker@2025.4.1-next.0

## 2.0.0-next.23

### Patch Changes

- Updated dependencies [013e4ff]
  - @neo4j-cypher/language-support@2.0.0-next.20

## 2.0.0-next.22

### Patch Changes

- 5bfdac2: restructure packages as part of move to pnpm
- Updated dependencies [88e4930]
- Updated dependencies [5bfdac2]
  - @neo4j-cypher/language-support@2.0.0-next.19

## 2.0.0-next.21

### Patch Changes

- Updated dependencies [1b971aa]
- Updated dependencies [07ac90f]
  - @neo4j-cypher/language-support@2.0.0-next.18

## 2.0.0-next.20

### Patch Changes

- Updated dependencies [bffbb19]
- Updated dependencies [826d922]
- Updated dependencies [1caab0c]
  - @neo4j-cypher/language-support@2.0.0-next.17

## 2.0.0-next.19

### Patch Changes

- a3e3e50: updating themes to use needle colors
- Updated dependencies [68f55d4]
- Updated dependencies [6d00433]
- Updated dependencies [c01b32a]
  - @neo4j-cypher/language-support@2.0.0-next.16

## 2.0.0-next.18

### Patch Changes

- Updated dependencies [50cc73e]
- Updated dependencies [5ef538d]
- Updated dependencies [b988d3b]
  - @neo4j-cypher/language-support@2.0.0-next.15

## 2.0.0-next.17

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

## 2.0.0-next.16

### Patch Changes

- Updated dependencies [84a12fc]
- Updated dependencies [d329252]
- Updated dependencies [b0e419e]
  - @neo4j-cypher/language-support@2.0.0-next.13

## 2.0.0-next.15

### Patch Changes

- adc5b64: using custom light color theme for the cypher editor
- Updated dependencies [88fbe63]
- Updated dependencies [22081b0]
- Updated dependencies [62ac442]
  - @neo4j-cypher/language-support@2.0.0-next.12

## 2.0.0-next.14

### Patch Changes

- d85c1e0: Fixes bug with auto-completions
- Updated dependencies [bccf518]
  - @neo4j-cypher/language-support@2.0.0-next.11

## 2.0.0-next.13

### Patch Changes

- Updated dependencies [8760c02]
  - @neo4j-cypher/language-support@2.0.0-next.10

## 2.0.0-next.12

### Patch Changes

- dcbe67d: Expose moveFocusOnTab property on the CypherEditor component to conditionally disable tab keymappings
- e9621c8: Re-export language support from react codemirror
- Updated dependencies [2e72ac8]
  - @neo4j-cypher/language-support@2.0.0-next.9

## 2.0.0-next.11

### Patch Changes

- Updated dependencies [05663bd]
  - @neo4j-cypher/language-support@2.0.0-next.8

## 2.0.0-next.10

### Patch Changes

- bb7e9d3: Simplify detection and handling of value prop updates

## 2.0.0-next.9

### Patch Changes

- fbd5f7e: allow signature help panel to render below editor when there's not enough space above it
- 09dfae2: Add an ariaLabel prop to CypherEditor
- 7154e94: Fix bug causing debouncing to override value
- 62c152f: execute single line query on enter by default
- cbfc75e: Fix a bug causing debounced value updates to get cancelled erroneously
- 04ae35e: Set initial latestDispatchedValue and flush debounced changes onExecute
  Add tests for debounce behaviour
- Updated dependencies [3661e9d]
- Updated dependencies [b76af58]
- Updated dependencies [21699b7]
- Updated dependencies [6afc0e3]
- Updated dependencies [39b924d]
  - @neo4j-cypher/language-support@2.0.0-next.7

## 2.0.0-next.8

### Patch Changes

- 6cc9022: Adds more props to the CypherEditor component
- Updated dependencies [e92d8c7]
  - @neo4j-cypher/language-support@2.0.0-next.6

## 2.0.0-next.7

### Patch Changes

- Updated dependencies [1f790d0]
  - @neo4j-cypher/language-support@2.0.0-next.5

## 2.0.0-next.6

### Patch Changes

- Updated dependencies
  - @neo4j-cypher/language-support@2.0.0-next.4

## 2.0.0-next.5

### Patch Changes

- 8cc77c6: Add support for console commands
- 1e210cb: Moves semantic analysis to a separate worker file
- Updated dependencies [8cc77c6]
- Updated dependencies [1e210cb]
- Updated dependencies [f6d20b2]
  - @neo4j-cypher/language-support@2.0.0-next.3

## 2.0.0-next.4

### Patch Changes

- 8de605b: Improved history prop change detection
- Updated dependencies [17909e3]
  - @neo4j-cypher/language-support@2.0.0-next.2

## 2.0.0-next.3

### Patch Changes

- Updated dependencies [a790700]
- Updated dependencies [08db455]
  - @neo4j-cypher/language-support@2.0.0-next.1

## 2.0.0-next.2

### Patch Changes

- 3866e43: Editor history is now a controlled prop

## 2.0.0-next.1

### Patch Changes

- Fix incorrect exports

## 2.0.0-next.0

### Major Changes

- 5819f6385: First alpha release of the new Neo4j's Cypher Language Support, including syntax highlighting, auto-completion and linting as features
