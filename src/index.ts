import { completeFromList, ifNotIn } from "@codemirror/autocomplete";
import {
  LRLanguage,
  LanguageSupport,
  delimitedIndent,
  foldInside,
  foldNodeProp,
  indentNodeProp,
} from "@codemirror/language";
import type { EditorState } from "@codemirror/state";
import type { NodePropSource } from "@lezer/common";
import { configureNesting, parser, simpleDocParser } from "lezer-macaulay2";
import { constants, functions, keywords, types } from "./completions.js";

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

// The extra props come after the built-in ones, so that they override them.
function buildLanguage(props: readonly NodePropSource[] = []) {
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
        ...props,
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

  return unnestedLanguage.configure({
    wrap: configureNesting({
      macaulay2: unnestedLanguage.parser,
      simpleDoc: docParser,
    }),
  });
}

export const macaulay2Language = buildLanguage();

const withType = (labels: string[], type: string) =>
  labels.map((label) => ({ label, type }));

const completion = ifNotIn(
  [
    "LineComment",
    "BlockComment",
    "ShebangComment",
    "String",
    "TripleSlashString",
  ],
  completeFromList([
    ...withType(constants, "constant"),
    ...withType(keywords, "keyword"),
    ...withType(types, "type"),
    ...withType(functions, "function"),
  ]),
);

export interface Macaulay2Config {
  // Extra node props, such as styleTags overrides. Unlike props added with
  // macaulay2Language.configure, they also apply to the code in TEST blocks
  // and docstrings.
  props?: readonly NodePropSource[];
}

export function macaulay2(config: Macaulay2Config = {}) {
  const language = config.props?.length
    ? buildLanguage(config.props)
    : macaulay2Language;
  return new LanguageSupport(
    language,
    language.data.of({ autocomplete: completion }),
  );
}
