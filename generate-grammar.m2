needsPackage "Style"

generateGrammar("src/legacy/grammar.ts", demark_"|")
generateGrammar("src/completions.ts", x -> demark(",\n  ", format \ x))
