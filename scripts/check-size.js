// Checks that what the browser downloads first stays small: the gzipped
// size of the JavaScript and CSS in dist/assets, against a budget.
// Run after `pnpm build`: `pnpm size`. Left out: Sentry, which loads only when
// error tracking is set up (src/app/error-tracking.ts), and Supabase, which
// loads after the page, for accounts (src/app/supabase.ts).
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

/** Budgets in kilobytes, gzipped. Raise them on purpose, in a reviewed change. */
export const BUDGETS = { js: 90, css: 15 }

const KB = 1024

/** Gzipped size of each file of a kind, and their total, in bytes. */
export function measure(dir, files) {
  const sizes = { js: 0, css: 0 }
  const rows = []
  for (const file of files) {
    const kind = file.endsWith('.js') ? 'js' : file.endsWith('.css') ? 'css' : null
    if (!kind || file.startsWith('sentry-') || file.startsWith('supabase-')) continue
    const size = gzipSync(readFileSync(join(dir, file))).length
    sizes[kind] += size
    rows.push({ file, kind, size })
  }
  return { sizes, rows }
}

/** The budgets that the sizes go over. */
export function overBudget(sizes, budgets = BUDGETS) {
  return Object.keys(budgets).filter((kind) => sizes[kind] > budgets[kind] * KB)
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = 'dist/assets'
  const { sizes, rows } = measure(dir, readdirSync(dir))
  for (const { file, size } of rows)
    console.log(`${(size / KB).toFixed(1).padStart(7)} kB  ${file}`)
  for (const kind of Object.keys(BUDGETS)) {
    console.log(`${kind}: ${(sizes[kind] / KB).toFixed(1)} kB of ${BUDGETS[kind]} kB gzipped`)
  }
  const over = overBudget(sizes)
  if (over.length > 0) {
    console.error(`Over budget: ${over.join(', ')}. Make it smaller, or raise the budget.`)
    process.exit(1)
  }
}
