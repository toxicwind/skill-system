/**
 * index.ts — @toxicwind/skill-system entrypoint.
 *
 * The estate's integrated main skill system: one frontmatter schema, one
 * discovery, one validation gate — shared by tau and kappa. Feature-flag
 * enabled (flag.ts): "integrated" routes both agents through here and disables
 * their original per-agent skill routes; "legacy" keeps the originals.
 */
export {
  parseFrontmatter,
  validateSkillFile,
  FrontmatterSchema,
  type Frontmatter,
  type ParsedSkillFile,
  type SkillValidation,
} from "./frontmatter.ts"
export {
  discoverSkills,
  categories,
  type DiscoveredSkill,
  type DiscoveryResult,
} from "./discovery.ts"
export { skillSystemMode, integrated, FLAG_ENV, type SkillSystemMode } from "./flag.ts"