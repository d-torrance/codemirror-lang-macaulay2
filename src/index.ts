import {
  LRLanguage,
  LanguageSupport,
  delimitedIndent,
  foldInside,
  foldNodeProp,
  indentNodeProp,
} from "@codemirror/language";
import type { EditorState } from "@codemirror/state";
import { configureNesting, parser, simpleDocParser } from "lezer-macaulay2";

// An unterminated comment or string has no closing delimiter.
const foldDelimited =
  (open: string, close: string) =>
  (node: { from: number; to: number }, state: EditorState) => ({
    from: node.from + open.length,
    to:
      node.to - node.from >= open.length + close.length &&
      state.sliceDoc(node.to - close.length, node.to) == close
        ? node.to - close.length
        : node.to,
  });

// Also parses the code in TEST blocks and docstrings, so that the props and
// language data apply there too.
const unnestedLanguage = LRLanguage.define({
  name: "macaulay2",
  parser: parser.configure({
    props: [
      indentNodeProp.add({
        ParenExpr: delimitedIndent({ closing: ")" }),
        Array: delimitedIndent({ closing: "]" }),
        List: delimitedIndent({ closing: "}" }),
        AngleBarList: delimitedIndent({ closing: "|>" }),
      }),
      foldNodeProp.add({
        "ParenExpr Array List AngleBarList": foldInside,
        BlockComment: foldDelimited("-*", "*-"),
        TripleSlashString: foldDelimited("///", "///"),
      }),
    ],
  }),
  languageData: {
    commentTokens: { line: "--", block: { open: "-*", close: "*-" } },
    closeBrackets: { brackets: ["(", "[", "{", '"'] },
    indentOnInput: /^\s*(?:[}\])]|\|>)$/,
  },
});

const docParser = simpleDocParser.configure({
  wrap: configureNesting({ macaulay2: unnestedLanguage.parser }),
});

export const macaulay2Language = unnestedLanguage.configure({
  wrap: configureNesting({
    macaulay2: unnestedLanguage.parser,
    simpleDoc: docParser,
  }),
});

export function macaulay2() {
  return new LanguageSupport(macaulay2Language);
}
