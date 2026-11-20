import { en } from './en.js'

const catalogs = { en }
let current = 'en'

export function setLanguage(code) {
  if (catalogs[code]) current = code
}

/** Look up a message and fill {name} placeholders. An unknown key returns the key. */
export function t(key, vars = {}) {
  const text = catalogs[current][key] ?? catalogs.en[key] ?? key
  return text.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m))
}
