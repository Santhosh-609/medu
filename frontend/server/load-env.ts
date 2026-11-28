import { readFileSync } from "node:fs"
import path from "node:path"

/** Bun does not apply Vite's `define`, so mirror the public env contract. */
const candidates = [".env.local", ".env"]

for (const file of candidates) {
  try {
    const contents = readFileSync(path.resolve(process.cwd(), file), "utf8")
    for (const line of contents.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
      if (!match) continue
      const [, key, raw] = match
      if (!(key in process.env)) {
        process.env[key] = raw.replace(/^["']|["']$/g, "")
      }
    }
  } catch {
    // optional
  }
}
