/**
 * Prints the generated TypeScript seed modules in the project's Prettier style (single quotes,
 * no semicolons, trailing commas, 100 columns), then runs Prettier itself over the result when
 * it is installed, so `npm run lint` and `npm run format:check` stay clean.
 */
const PRINT_WIDTH = 100
const INDENT = '  '
/** Prettier keeps a long string on the line of a key shorter than tabWidth + 3 characters. */
const SHORT_KEY = 5

const WIDE = /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠]/u

/** Display width, counting East Asian wide characters as two columns (as Prettier does). */
function width(text) {
  let columns = 0
  for (const char of text) columns += WIDE.test(char) ? 2 : 1
  return columns
}

/** A string literal with Prettier's quote choice: single quotes unless doubles escape less. */
export function tsString(value) {
  const text = String(value)
  const singles = text.split("'").length - 1
  const doubles = text.split('"').length - 1
  const quote = singles > doubles ? '"' : "'"
  const escaped = text
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replaceAll(quote, `\\${quote}`)
  return `${quote}${escaped}${quote}`
}

/** Object keys are quoted only when they are not identifiers (Prettier's "as-needed"). */
const tsKey = (key) => (/^[A-Za-z_$][\w$]*$/.test(key) ? key : tsString(key))

/** Prints strings, numbers, booleans, arrays and plain objects; objects are always expanded. */
export function tsLiteral(value, level = 0) {
  const pad = INDENT.repeat(level)
  const inner = INDENT.repeat(level + 1)
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]'
    return `[\n${value.map((item) => `${inner}${tsLiteral(item, level + 1)},\n`).join('')}${pad}]`
  }
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value).filter(([, item]) => item !== undefined)
    if (entries.length === 0) return '{}'
    return `{\n${entries.map(([key, item]) => tsProperty(key, item, level + 1)).join('')}${pad}}`
  }
  if (typeof value === 'string') return tsString(value)
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  if (typeof value === 'boolean') return String(value)
  throw new TypeError(`Cannot print ${String(value)} as a TypeScript literal`)
}

function tsProperty(key, value, level) {
  const pad = INDENT.repeat(level)
  const name = tsKey(key)
  const printed = tsLiteral(value, level)
  const line = `${pad}${name}: ${printed},`
  if (typeof value === 'string' && width(line) > PRINT_WIDTH && width(name) >= SHORT_KEY) {
    return `${pad}${name}:\n${pad}${INDENT}${printed},\n`
  }
  return `${line}\n`
}

/**
 * Formats TypeScript with the project's Prettier options. Plugins are left out: the generated
 * modules have no class names for the Tailwind plugin to sort.
 */
export async function prettierFormat(code, filepath) {
  let prettier
  try {
    prettier = await import('prettier')
  } catch {
    return code
  }
  const config = (await prettier.resolveConfig(filepath)) ?? {}
  const options = Object.fromEntries(
    Object.entries(config).filter(([key]) => key !== 'plugins' && !key.startsWith('tailwind')),
  )
  return prettier.format(code, { ...options, filepath, parser: 'typescript' })
}
