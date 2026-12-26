// Resolves the "@/" alias of tsconfig.json for the tests, which run `.ts` files
// directly with Node and cannot read the paths of tsconfig.json.
const sourceRoot = new URL("../src/", import.meta.url);

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    return nextResolve(new URL(`${specifier.slice(2)}.ts`, sourceRoot).href, context);
  }
  return nextResolve(specifier, context);
}
