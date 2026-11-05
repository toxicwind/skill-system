/**
 * discovery.ts — the ONE SKILL.md discovery.
 *
 * Scans a skills root (the azurite dir both tau and kappa symlink to) for
 * SKILL.md files, parses + validates each, and returns the skill index.
 * Replaces tau's discovery/skillshare.ts and kappa's kappacode/skill discovery.
 */
import { readdirSync, readFileSync, existsSync } from "node:fs"
import { join } from "node:path"
import { parseFrontmatter, validateSkillFile, type Frontmatter } from "./frontmatter.ts"

export interface DiscoveredSkill {
  name: string
  file: string
  frontmatter: Frontmatter
  body: string
  /** Category dir (e.g. "03_systems_runtime") when the root is categorized. */
  category?: string
  validation: { ok: boolean; errors: string[] }
}

export interface DiscoveryResult {
  root: string
  skills: DiscoveredSkill[]
  scanned: number
  failing: number
}

/** Discover all SKILL.md files under a skills root. */
export function discoverSkills(root: string): DiscoveryResult {
  const skills: DiscoveredSkill[] = []
  let scanned = 0
  let failing = 0
  const walk = (dir: string, category?: string): void => {
    if (!existsSync(dir)) return
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.name === "__pycache__") continue
      const p = join(dir, entry.name)
      if (entry.isDirectory()) {
        walk(p, category ?? (entry.name.includes("_") ? entry.name : undefined))
      } else if (entry.name === "SKILL.md") {
        scanned++
        const text = readFileSync(p, "utf8")
        const parsed = parseFrontmatter(text)
        const validation = validateSkillFile(text, p)
        if (!validation.ok) failing++
        skills.push({
          name: parsed?.frontmatter.name ?? entry.name.replace(/\.md$/, ""),
          file: p,
          frontmatter: parsed?.frontmatter ?? {},
          body: parsed?.body ?? text,
          category,
          validation,
        })
      }
    }
  }
  walk(root)
  return { root, skills, scanned, failing }
}

/** The categorized roots (the azurite convention: NN_category/SKILL.md). */
export function categories(root: string): string[] {
  if (!existsSync(root)) return []
  return readdirSync(root, { withFileTypes: true })
    .filter((e) => e.isDirectory() && /^\d+_/.test(e.name))
    .map((e) => e.name)
    .sort()
}