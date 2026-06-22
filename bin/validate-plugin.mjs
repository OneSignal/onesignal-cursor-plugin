#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];
const warnings = [];

function fail(message) {
  errors.push(message);
}

function warn(message) {
  warnings.push(message);
}

function readJson(relativePath) {
  const fullPath = path.join(root, relativePath);
  if (!fs.existsSync(fullPath)) {
    fail(`${relativePath} is missing`);
    return null;
  }

  try {
    return JSON.parse(fs.readFileSync(fullPath, "utf8"));
  } catch (error) {
    fail(`${relativePath} is not valid JSON: ${error.message}`);
    return null;
  }
}

function assertRelativePath(label, value) {
  if (typeof value !== "string") {
    fail(`${label} must be a string`);
    return;
  }
  if (path.isAbsolute(value) || value.includes("..")) {
    fail(`${label} must be a relative path without '..': ${value}`);
  }
}

function assertExists(label, value) {
  assertRelativePath(label, value);
  const fullPath = path.join(root, value);
  if (!fs.existsSync(fullPath)) {
    fail(`${label} does not exist: ${value}`);
  }
}

function extractFrontmatter(filePath) {
  const text = fs.readFileSync(filePath, "utf8");
  if (!text.startsWith("---\n")) {
    return null;
  }
  const end = text.indexOf("\n---", 4);
  if (end === -1) {
    return null;
  }
  const yaml = text.slice(4, end).trim();
  const fields = {};
  for (const line of yaml.split(/\r?\n/)) {
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (match) {
      fields[match[1]] = match[2].trim().replace(/^["']|["']$/g, "");
    }
  }
  return fields;
}

function walkFiles(dir, predicate) {
  if (!fs.existsSync(dir)) {
    return [];
  }
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, predicate));
    } else if (predicate(fullPath)) {
      results.push(fullPath);
    }
  }
  return results;
}

const plugin = readJson(".cursor-plugin/plugin.json");
if (plugin) {
  if (!/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(plugin.name || "")) {
    fail("plugin name must be lowercase kebab/dot case and start/end with alphanumeric");
  }
  for (const required of ["description", "version", "author", "repository", "license"]) {
    if (!plugin[required]) {
      warn(`plugin.json is missing recommended field: ${required}`);
    }
  }
  if (plugin.author && !plugin.author.name) {
    fail("plugin.json author.name is required when author is present");
  }
  for (const field of ["logo", "skills", "rules", "commands", "mcpServers"]) {
    if (plugin[field]) {
      assertExists(`plugin.json ${field}`, plugin[field]);
    }
  }
}

const mcp = readJson("mcp.json");
if (mcp) {
  if (!mcp.mcpServers || typeof mcp.mcpServers !== "object") {
    fail("mcp.json must contain a top-level mcpServers object");
  } else if (!mcp.mcpServers.onesignal) {
    fail("mcp.json must define mcpServers.onesignal");
  } else {
    const server = mcp.mcpServers.onesignal;
    if (server.type !== "http") {
      fail("mcpServers.onesignal.type must be 'http'");
    }
    if (server.url !== "https://mcp.onesignal.com/mcp") {
      fail("mcpServers.onesignal.url must point to https://mcp.onesignal.com/mcp for API-key mode");
    }
    if (!server.headers || server.headers.api_key !== "${env:ONESIGNAL_REST_API_KEY}") {
      fail("mcpServers.onesignal.headers.api_key must use ${env:ONESIGNAL_REST_API_KEY}");
    }
  }
}

const skillFiles = walkFiles(path.join(root, "skills"), (file) => path.basename(file) === "SKILL.md");
if (skillFiles.length === 0) {
  fail("at least one skills/*/SKILL.md file is required");
}
for (const file of skillFiles) {
  const frontmatter = extractFrontmatter(file);
  const relativePath = path.relative(root, file);
  if (!frontmatter) {
    fail(`${relativePath} is missing YAML frontmatter`);
    continue;
  }
  if (!frontmatter.name) {
    fail(`${relativePath} frontmatter is missing name`);
  }
  if (!frontmatter.description) {
    fail(`${relativePath} frontmatter is missing description`);
  }
}

for (const dir of ["rules", "commands"]) {
  const files = walkFiles(path.join(root, dir), (file) => /\.(md|mdc|markdown|txt)$/.test(file));
  if (files.length === 0) {
    fail(`${dir}/ must contain at least one component file`);
  }
  for (const file of files) {
    const frontmatter = extractFrontmatter(file);
    const relativePath = path.relative(root, file);
    if (!frontmatter) {
      fail(`${relativePath} is missing YAML frontmatter`);
      continue;
    }
    if (!frontmatter.description) {
      fail(`${relativePath} frontmatter is missing description`);
    }
  }
}

const suspiciousSecretFiles = walkFiles(root, (file) => {
  const relativePath = path.relative(root, file);
  return !relativePath.startsWith(".git/") && !relativePath.startsWith("node_modules/");
});
for (const file of suspiciousSecretFiles) {
  const relativePath = path.relative(root, file);
  const text = fs.readFileSync(file, "utf8");
  if (relativePath === ".env.example") {
    continue;
  }

  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^ONESIGNAL_REST_API_KEY=(.+)$/);
    if (match && !match[1].startsWith("replace-with")) {
      fail(`${relativePath} appears to contain a real ONESIGNAL_REST_API_KEY value`);
    }
  }
}

for (const message of warnings) {
  console.warn(`warning: ${message}`);
}

if (errors.length > 0) {
  for (const message of errors) {
    console.error(`error: ${message}`);
  }
  process.exit(1);
}

console.log(`Validated OneSignal Cursor plugin: ${skillFiles.length} skills, MCP config, rules, and commands.`);
