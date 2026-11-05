/**
 * flag.ts — the integrated-skill-system feature flag.
 *
 * `skills.system: "integrated" | "legacy"` — when "integrated" (the default
 * once adopted), tau and kappa route ALL skill operations through this system
 * and DISABLE their original per-agent skill routes. When "legacy", the
 * originals run unchanged (the flag is the rollback path — never roll back
 * code, but the flag is the runtime escape hatch).
 */
export type SkillSystemMode = "integrated" | "legacy"

export const FLAG_ENV = "SKILL_SYSTEM_MODE"

export function skillSystemMode(configured?: string): SkillSystemMode {
  const env = process.env[FLAG_ENV]
  const value = env ?? configured
  return value === "legacy" ? "legacy" : "integrated"
}

/** True when the integrated system owns skill routing (the originals are disabled). */
export function integrated(configured?: string): boolean {
  return skillSystemMode(configured) === "integrated"
}