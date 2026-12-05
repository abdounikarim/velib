import { readFileSync } from 'node:fs'

/**
 * Loads one of the classic scripts of public/js/ and returns the global
 * object it declares (for example VelibInfo). Needed until the scripts
 * become ES modules.
 */
export function loadScript(file, globalName) {
  const code = readFileSync(new URL(`../../../public/js/${file}`, import.meta.url), 'utf8')
  return new Function(`${code}\nreturn ${globalName};`)()
}
