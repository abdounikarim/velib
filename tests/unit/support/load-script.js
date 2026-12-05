import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

/**
 * Loads one of the app scripts of src/app/ and returns the object it
 * declares (for example VelibInfo). Needed until the scripts become ES
 * modules that the tests can import.
 */
export function loadScript(file, globalName) {
  const code = readFileSync(resolve(import.meta.dirname, '../../../src/app', file), 'utf8')
  return new Function('window', `${code}\nreturn ${globalName};`)({})
}
