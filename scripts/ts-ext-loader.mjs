import { pathToFileURL } from "node:url"
import { dirname, resolve as resolvePath } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolvePath(dirname(fileURLToPath(import.meta.url)), "..")

function withTsExtension(specifier) {
  if (
    specifier.endsWith(".ts") ||
    specifier.endsWith(".js") ||
    specifier.endsWith(".mjs") ||
    specifier.endsWith(".json")
  ) {
    return specifier
  }
  return `${specifier}.ts`
}

export async function resolve(specifier, context, nextResolve) {
  const mapped = specifier.startsWith("@/")
    ? pathToFileURL(resolvePath(root, specifier.slice(2))).href
    : specifier

  try {
    return await nextResolve(mapped, context)
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ERR_MODULE_NOT_FOUND" &&
      (mapped.startsWith(".") || mapped.startsWith("file:"))
    ) {
      return nextResolve(withTsExtension(mapped), context)
    }
    throw error
  }
}
