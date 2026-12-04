import * as assert from "assert";
import { createRequire } from "module";

const require = createRequire(import.meta.url);

// A built entry point, such as "legacy/index", in ESM ("js") or CommonJS.
const load = (entry, ext) =>
  ext == "cjs"
    ? require(`../dist/${entry}.cjs`)
    : import(`../dist/${entry}.js`);

describe("builds", function () {
  // The legacy mode registers itself with CodeMirror 5 when loaded.
  let registered = [];

  before(function () {
    globalThis.CodeMirror = {
      defineSimpleMode: (name, mode) => registered.push({ name, mode }),
    };
  });

  after(function () {
    delete globalThis.CodeMirror;
  });

  describe("CommonJS", function () {
    for (let entry of ["index", "legacy/index"])
      it(`exports the same names from ${entry}.cjs as from .js`, async function () {
        let cjs = await load(entry, "cjs");
        let esm = await load(entry, "js");
        assert.deepEqual(Object.keys(cjs).sort(), Object.keys(esm).sort());
      });
  });

  describe("legacy mode", function () {
    for (let ext of ["js", "cjs"])
      it(`registers itself from legacy/index.${ext}`, async function () {
        let { macaulay2Mode } = await load("legacy/index", ext);
        assert.ok(macaulay2Mode.start.length > 0);
        assert.ok(
          registered.some(
            ({ name, mode }) => name == "macaulay2" && mode == macaulay2Mode,
          ),
        );
      });
  });
});
