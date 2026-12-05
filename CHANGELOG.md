## version 0.4.1

- Release date: 2026-12-04
- Add a `props` option to `macaulay2()` for extra node props, which, unlike
  props added with `macaulay2Language.configure()`, also apply in TEST blocks
  and docstrings

## version 0.4.0

- Release date: 2026-12-04
- Use lezer-macaulay2 for the CodeMirror 6 language, with indentation,
  folding, and comment and bracket handling, also in TEST blocks and
  docstrings
- `macaulay2()` now returns a `LanguageSupport`; the language itself is
  exported as `macaulay2Language`
- Add autocompletion of Macaulay2 symbols
- Fix the type declarations of the legacy CodeMirror 5 module
- Add type declarations for the CommonJS builds

## version 0.3.2

- Release date: 2026-11-27
- Update symbols for Macaulay2 1.26.11

## version 0.3.1

- Release date: 2026-06-10
- Update symbols for Macaulay2 1.26.06

## version 0.3.0

- Release date: 2026-05-29
- Distribute legacy CodeMirror 5 module

## version 0.2.6

- Release date: 2026-05-11
- Use @rollup/plugin-typescript again to generate declarations file.

## version 0.2.5

- Release date: 2026-05-10
- Update symbols for Macaulay2 1.26.05

## version 0.2.4

- Release date: 2026-03-01
- Simplify dependencies

## version 0.2.3

- Release date: 2026-01-11
- Update template so it generates code that prettier accepts

## version 0.2.2

- Release date: 2026-01-11
- Switch to @rollup/plugin-typescript
- Add eslint & prettier support

## version 0.2.1

- Release date: 2025-11-16
- Update symbols for Macaulay2 1.25.11

## version 0.2.0

- Release date: 2025-05-16
- Add "npm run update" for updating grammar file
- Remove redundant keywords and add more atoms
- Update symbols for Macaulay2 1.25.05

## version 0.1.1

- Release date: 2025-02-26
- Clean up npm package

## version 0.1.0

- Release date: 2025-02-25
- Initial release
