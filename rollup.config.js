import typescript from "@rollup/plugin-typescript";
import { copyFileSync } from "fs";

const external = (id) => id != "tslib" && !/^(\.\.?\/|\/|\w:)/.test(id);

// TypeScript reads .d.ts as ESM here, so the .cjs files need .d.cts copies.
const ctsDeclarations = (files) => ({
  name: "cts-declarations",
  closeBundle() {
    for (let file of files) copyFileSync(`${file}.d.ts`, `${file}.d.cts`);
  },
});

export default {
  input: { index: "src/index.ts", "legacy/index": "src/legacy/index.ts" },
  external,
  output: [
    { dir: "dist", format: "cjs", entryFileNames: "[name].cjs" },
    { dir: "dist", format: "es" },
  ],
  plugins: [
    typescript({ declarationDir: "dist" }),
    ctsDeclarations(["dist/index", "dist/legacy/index"]),
  ],
};
