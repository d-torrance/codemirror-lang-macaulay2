import typescript from "@rollup/plugin-typescript";

const external = (id) => id != "tslib" && !/^(\.\.?\/|\/|\w:)/.test(id);

export default {
  input: { index: "src/index.ts", "legacy/index": "src/legacy/index.ts" },
  external,
  output: [
    { dir: "dist", format: "cjs", entryFileNames: "[name].cjs" },
    { dir: "dist", format: "es" },
  ],
  plugins: [typescript({ declarationDir: "dist" })],
};
