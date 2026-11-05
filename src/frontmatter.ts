/**
 * frontmatter.ts — the ONE SKILL.md frontmatter parser/validator.
 *
 * Shared by tau (capability/skill.ts) and kappa (kappacode/skill/*) when the
 * integrated flag is on. Supersedes both per-agent parsers — the schema is the
 * union of tau's SkillFrontmatter and the agentskills.io spec.
 */
import { z } from "zod"

export const FrontmatterSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  globs: z.array(z.string()).optional(),
  alwaysApply: z.boolean().optional(),
  /** Omit from the system prompt listing (tau `hide` / agentskills `disable-model-invocation`). */
  hide: z.boolean().optional(),
  disableModelInvocation: z.boolean().optional(),
}).passthrough()

export type Frontmatter = z.infer<typeof FrontmatterSchema>

export interface ParsedSkillFile {
  frontmatter: Frontmatter
  body: string
}

/** Parse a SKILL.md's leading `--- ... ---` block. Returns null when absent/malformed. */
export function parseFrontmatter(text: string): ParsedSkillFile | null {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)
  if (!m) return null
  // Minimal YAML subset: key: value lines (bools/strings/arrays). No full YAML
  // dep — the estate's SKILL.md frontmatter is flat by convention.
  const fm: Record<string, unknown> = {}
  for (const line of m[1].split("\n")) {
    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line.trim())
    if (!kv) continue
    const [, k, raw] = kv
    const v = raw.trim()
    if (v === "true") fm[k] = true
    else if (v === "false") fm[k] = false
    else if (v.startsWith("[") && v.endsWith("]")) fm[k] = v.slice(1, -1).split(",").map((s) => s.trim().replace(/^["']|["']$/g, ""))
    else fm[k] = v.replace(/^["']|["']$/g, "")
  }
  const parsed = FrontmatterSchema.safeParse(fm)
  return parsed.success ? { frontmatter: parsed.data, body: text.slice(m[0].length).trimStart() } : null
}

export interface SkillValidation {
  ok: boolean
  errors: string[]
}

/** Validate a SKILL.md — the shared gate (what `skill-check` runs). */
export function validateSkillFile(text: string, file: string): SkillValidation {
  const errors: string[] = []
  const parsed = parseFrontmatter(text)
  if (!parsed) {
    errors.push("missing frontmatter block (no leading `--- ... ---`)")
    return { ok: false, errors }
  }
  const fm = parsed.frontmatter
  if (!fm.name) errors.push("missing `name`")
  if (!fm.description) errors.push("missing `description`")
  if (fm.name && !/^[a-z0-9-]+$/.test(fm.name)) errors.push(`name "${fm.name}" is not kebab-case`)
  return { ok: errors.length === 0, errors }
}