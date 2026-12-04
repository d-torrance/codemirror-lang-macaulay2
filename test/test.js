import { macaulay2 } from "../dist/index.js";
import { fileTests } from "@lezer/generator/dist/test";
import { ensureSyntaxTree } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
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

describe("nesting", function () {
  it("applies the language data in TEST blocks", function () {
    let doc = "TEST ///\nassert true\n///";
    let state = EditorState.create({ doc, extensions: [macaulay2()] });
    ensureSyntaxTree(state, doc.length);
    let pos = doc.indexOf("assert");
    assert.deepEqual(state.languageDataAt("commentTokens", pos), [
      { line: "--", block: { open: "-*", close: "*-" } },
    ]);
  });
});
