import { describe, expect, test } from "bun:test"
import { parseFrontmatter, validateSkillFile } from "../src/frontmatter.ts"
import { discoverSkills, categories } from "../src/discovery.ts"
import { skillSystemMode, integrated } from "../src/flag.ts"
import { writeFileSync, mkdirSync, rmSync } from "node:fs"
import { join } from "node:path"

const TMP = "/tmp/skill-system-test"

function setup(): string {
  rmSync(TMP, { recursive: true, force: true })
  mkdirSync(join(TMP, "01_cat", "alpha"), { recursive: true })
  mkdirSync(join(TMP, "02_other", "beta"), { recursive: true })
  writeFileSync(join(TMP, "01_cat", "alpha", "SKILL.md"), "---\nname: alpha\ndescription: Alpha skill\n---\nbody")
  writeFileSync(join(TMP, "02_other", "beta", "SKILL.md"), "no frontmatter here")
  return TMP
}

describe("frontmatter", () => {
  test("parses a valid block", () => {
    const p = parseFrontmatter("---\nname: alpha\ndescription: d\nhide: true\n---\nbody")
    expect(p).not.toBeNull()
    expect(p!.frontmatter.name).toBe("alpha")
    expect(p!.frontmatter.hide).toBe(true)
    expect(p!.body).toBe("body")
  })
  test("returns null when absent", () => {
    expect(parseFrontmatter("no frontmatter")).toBeNull()
  })
  test("parses array values", () => {
    const p = parseFrontmatter("---\nname: x\nglobs: [\"*.ts\", \"*.tsx\"]\n---\n")
    expect(p!.frontmatter.globs).toEqual(["*.ts", "*.tsx"])
  })
})

describe("validateSkillFile", () => {
  test("valid skill passes", () => {
    const v = validateSkillFile("---\nname: alpha\ndescription: d\n---\n", "f")
    expect(v.ok).toBe(true)
  })
  test("missing frontmatter fails", () => {
    const v = validateSkillFile("no block", "f")
    expect(v.ok).toBe(false)
    expect(v.errors[0]).toContain("frontmatter")
  })
  test("missing description fails", () => {
    const v = validateSkillFile("---\nname: alpha\n---\n", "f")
    expect(v.ok).toBe(false)
    expect(v.errors.join(" ")).toContain("description")
  })
})

describe("discovery", () => {
  test("discovers skills + categories", () => {
    const root = setup()
    const r = discoverSkills(root)
    expect(r.scanned).toBe(2)
    expect(r.failing).toBe(1)
    expect(r.skills.length).toBe(2)
    expect(categories(root)).toEqual(["01_cat", "02_other"])
    rmSync(TMP, { recursive: true, force: true })
  })
})

describe("flag", () => {
  test("integrated is the default", () => {
    delete process.env.SKILL_SYSTEM_MODE
    expect(skillSystemMode()).toBe("integrated")
    expect(integrated()).toBe(true)
  })
  test("legacy is the rollback path", () => {
    expect(skillSystemMode("legacy")).toBe("legacy")
    expect(integrated("legacy")).toBe(false)
    expect(integrated("integrated")).toBe(true)
  })
  test("env overrides config", () => {
    process.env.SKILL_SYSTEM_MODE = "legacy"
    expect(skillSystemMode("integrated")).toBe("legacy")
    delete process.env.SKILL_SYSTEM_MODE
  })
})