const fs = require("fs");
const path = require("path");

const SKILLS_DIR = path.join(__dirname, "..", "skills");

const SKILL_SCHEMA = {
  type: "object",
  required: ["name", "description", "version", "dependencies"],
  properties: {
    name: { type: "string", pattern: "^[a-z][a-z0-9-]*$" },
    description: { type: "string", minLength: 1 },
    version: { type: "string", pattern: "^\\d+\\.\\d+\\.\\d+$" },
    dependencies: {
      type: "object",
      additionalProperties: { type: "string" },
    },
    env: {
      type: "array",
      items: {
        type: "object",
        required: ["name"],
        properties: {
          name: { type: "string" },
          required: { type: "boolean" },
          description: { type: "string" },
        },
      },
    },
    tools: {
      type: "array",
      items: { type: "string" },
    },
  },
  additionalProperties: false,
};

function validateManifest(manifest) {
  try {
    const Ajv = require("ajv");
    const ajv = new Ajv();
    const valid = ajv.validate(SKILL_SCHEMA, manifest);
    if (!valid) {
      const errors = ajv.errors.map((e) => `${e.instancePath} ${e.message}`);
      throw new Error(`Invalid skill manifest: ${errors.join(", ")}`);
    }
  } catch (err) {
    if (err.code === "MODULE_NOT_FOUND") {
      // ajv not installed — skip validation gracefully
      return;
    }
    throw err;
  }
}

/**
 * Load a single skill by name.
 * Returns { manifest, prompt, tools } where tools is an array of
 * loaded tool definitions from the skill's tools/ directory.
 */
function loadSkill(name) {
  const skillDir = path.join(SKILLS_DIR, name);

  if (!fs.existsSync(skillDir)) {
    throw new Error(`Skill not found: ${name}`);
  }

  const manifestPath = path.join(skillDir, "skill.json");
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Missing skill.json in skill: ${name}`);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
  validateManifest(manifest);

  let prompt = "";
  const promptPath = path.join(skillDir, "prompt.md");
  if (fs.existsSync(promptPath)) {
    prompt = fs.readFileSync(promptPath, "utf-8");
  }

  const tools = [];
  if (Array.isArray(manifest.tools)) {
    for (const toolRelPath of manifest.tools) {
      const toolPath = path.join(skillDir, toolRelPath);
      if (fs.existsSync(toolPath)) {
        tools.push(require(toolPath));
      }
    }
  }

  return { manifest, prompt, tools };
}

/**
 * Discover and load all skills from the skills/ directory.
 * Returns an array of { manifest, prompt, tools } objects.
 */
function loadAllSkills() {
  if (!fs.existsSync(SKILLS_DIR)) return [];

  return fs
    .readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .filter((entry) => {
      return fs.existsSync(path.join(SKILLS_DIR, entry.name, "skill.json"));
    })
    .map((entry) => loadSkill(entry.name));
}

/**
 * Merge npm dependencies from selected skills into a single object
 * and return the `npm install` command string.
 */
function aggregateDependencies(skills) {
  const merged = {};
  for (const skill of skills) {
    const deps = skill.manifest.dependencies || {};
    for (const [pkg, version] of Object.entries(deps)) {
      merged[pkg] = version;
    }
  }

  const installArgs = Object.entries(merged)
    .map(([pkg, ver]) => `${pkg}@${ver}`)
    .join(" ");

  return {
    dependencies: merged,
    installCommand: installArgs ? `npm install ${installArgs}` : null,
  };
}

/**
 * Concatenate all prompt.md files from selected skills into a single
 * system prompt string, separated by section dividers.
 */
function buildSystemPrompt(skills) {
  const sections = skills
    .filter((s) => s.prompt)
    .map((s) => {
      return `<!-- skill: ${s.manifest.name} -->\n${s.prompt}`;
    });

  return sections.join("\n\n---\n\n");
}

/**
 * Collect all tool definitions from selected skills into a flat array
 * suitable for passing to createSdkMcpServer's tools option.
 */
function buildMcpTools(skills) {
  const allTools = [];
  for (const skill of skills) {
    for (const toolDef of skill.tools) {
      allTools.push(toolDef);
    }
  }
  return allTools;
}

module.exports = {
  loadSkill,
  loadAllSkills,
  aggregateDependencies,
  buildSystemPrompt,
  buildMcpTools,
  SKILL_SCHEMA,
};
