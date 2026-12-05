import { readFileSync } from 'node:fs'

/**
 * Loads one of the app scripts of src/app/ and returns the object it
 * declares (for example VelibInfo). Needed until the scripts become ES
 * modules that the tests can import.
 */
export function loadScript(file, globalName) {
  const code = readFileSync(new URL(`../../../src/app/${file}`, import.meta.url), 'utf8')
  return new Function('window', `${code}\nreturn ${globalName};`)({})
}
