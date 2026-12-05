import { macaulay2, macaulay2Language } from "../dist/index.js";
import { fileTests } from "@lezer/generator/dist/test";
import { CompletionContext } from "@codemirror/autocomplete";
import {
  ensureSyntaxTree,
  foldable,
  getIndentation,
} from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import {
  highlightTree,
  styleTags,
  tagHighlighter,
  tags,
} from "@lezer/highlight";
import * as assert from "assert";

import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
let caseDir = path.dirname(fileURLToPath(import.meta.url));

for (let file of fs.readdirSync(caseDir)) {
  if (!/\.txt$/.test(file)) continue;

  let name = /^[^.]*/.exec(file)[0];

  describe(name, function () {
    for (let { name, run } of fileTests(
      fs.readFileSync(path.join(caseDir, file), "utf8"),
      file,
    ))
      it(name, function () {
        run(macaulay2().language.parser);
      });
  });
}

// An editor state for doc, fully parsed.
function stateOf(doc) {
  let state = EditorState.create({ doc, extensions: [macaulay2()] });
  ensureSyntaxTree(state, doc.length);
  return state;
}

// The labels completed at pos, by default the end of doc.
function complete(doc, pos = doc.length) {
  let state = stateOf(doc);
  let [source] = state.languageDataAt("autocomplete", pos);
  let result = source(new CompletionContext(state, pos, true));
  return result?.options.map(({ label, type }) => `${label}:${type}`);
}

// Retag builtin types as tagName with the props option, and return the parts
// of doc that get that tag.
function tagNames(doc) {
  let { language } = macaulay2({
    props: [styleTags({ BuiltinType: tags.tagName })],
  });
  let highlighter = tagHighlighter([{ tag: tags.tagName, class: "t" }]);
  let tagged = [];
  highlightTree(language.parser.parse(doc), highlighter, (from, to) =>
    tagged.push(doc.slice(from, to)),
  );
  return tagged;
}

// The fold range starting on the first line of doc.
function firstLineFold(doc) {
  let state = stateOf(doc);
  let line = state.doc.line(1);
  return foldable(state, line.from, line.to);
}

describe("language support", function () {
  describe("indentation", function () {
    for (let open of ["(", "[", "{", "<|"])
      it(`indents inside ${open}`, function () {
        let doc = `f${open}\n`;
        assert.equal(getIndentation(stateOf(doc), doc.length), 2);
      });

    it("dedents a closing bracket", function () {
      let doc = "f(\n  x\n)";
      assert.equal(getIndentation(stateOf(doc), doc.length - 1), 0);
    });

    it("indents in TEST blocks", function () {
      let doc = "TEST ///\nf(\n";
      assert.equal(getIndentation(stateOf(doc), doc.length), 2);
    });
  });

  describe("folding", function () {
    it("folds brackets", function () {
      assert.deepEqual(firstLineFold("{\n  1,\n  2\n}"), { from: 1, to: 11 });
    });

    it("folds block comments", function () {
      assert.deepEqual(firstLineFold("-* a\nb *-"), { from: 2, to: 7 });
    });

    it("folds strings to their end", function () {
      assert.deepEqual(firstLineFold("///\nfoo\n///"), { from: 3, to: 8 });
      assert.deepEqual(firstLineFold("///\nfoo\nbar"), { from: 3, to: 11 });
    });
  });

  describe("nesting", function () {
    it("applies the language data in TEST blocks", function () {
      let doc = "TEST ///\nassert true\n///";
      let state = stateOf(doc);
      let pos = doc.indexOf("assert");
      assert.deepEqual(state.languageDataAt("commentTokens", pos), [
        { line: "--", block: { open: "-*", close: "*-" } },
      ]);
    });

    it("leaves empty docstrings as strings", function () {
      for (let doc of ["doc ///", "doc //////", "TEST ///", "TEST //////"]) {
        let tree = ensureSyntaxTree(stateOf(doc), doc.length);
        assert.equal(
          tree.resolveInner(doc.length, -1).name,
          "TripleSlashString",
        );
      }
    });
  });

  describe("props", function () {
    it("applies at the top level", function () {
      assert.deepEqual(tagNames("QQ"), ["QQ"]);
    });

    it("applies in TEST blocks", function () {
      assert.deepEqual(tagNames("TEST ///\nQQ\n///"), ["QQ"]);
    });

    it("applies in docstring examples", function () {
      let doc = "doc ///\nKey\n  x\nExample\n  QQ\n///";
      assert.deepEqual(tagNames(doc), ["QQ"]);
    });

    it("leaves the shared language alone without props", function () {
      assert.equal(macaulay2().language, macaulay2Language);
    });
  });

  describe("completion", function () {
    it("completes builtins", function () {
      let options = complete("I = monomialCurve");
      assert.ok(options.includes("monomialCurveIdeal:function"));
      assert.ok(options.includes("then:keyword"));
      assert.ok(options.includes("Ideal:type"));
      assert.ok(options.includes("true:constant"));
    });

    it("skips comments and strings", function () {
      assert.equal(complete("-- monomialCurve"), undefined);
      assert.equal(complete('"monomialCurve"', 14), undefined);
      assert.equal(complete('"monomialCurve'), undefined);
    });
  });
});
