#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const assetRoot = path.join(root, "public", "assets");
const errors = [];
const packageIds = new Set();
const assetIds = new Set();
const assetPaths = new Set();
let manifestCount = 0;
let assetCount = 0;

function fail(file, message) {
  errors.push(`${path.relative(root, file)}: ${message}`);
}

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : entry.name === "manifest.json" ? [full] : [];
  });
}

function isSafeRelativeUrlPath(value) {
  if (typeof value !== "string" || !value.trim() || path.isAbsolute(value) ||
      value.includes("\\") || /[?#\u0000-\u001f\u007f]/.test(value) ||
      /^[a-z][a-z0-9+.-]*:/i.test(value)) return false;
  return value.split("/").every((segment) => {
    if (!segment) return false;
    let decoded;
    try { decoded = decodeURIComponent(segment); } catch (_) { return false; }
    return decoded !== "." && decoded !== ".." && !decoded.includes("%") && !/[\\/\u0000-\u001f\u007f]/.test(decoded);
  });
}

function isSha256(value) {
  return typeof value === "string" && /^[a-f0-9]{64}$/i.test(value);
}

for (const file of walk(assetRoot)) {
  manifestCount += 1;
  let doc;
  try {
    doc = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    fail(file, `invalid JSON (${error.message})`);
    continue;
  }

  const required = ["schema_version", "package_id", "package_version", "category", "description", "runtime_root", "status", "assets"];
  for (const key of required) {
    if (!(key in doc)) fail(file, `missing required field "${key}"`);
  }
  if (doc.schema_version !== 1) fail(file, "schema_version must be 1");
  if (typeof doc.package_id !== "string" || !/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(doc.package_id)) {
    fail(file, "package_id must be a lowercase stable identifier");
  } else if (packageIds.has(doc.package_id)) {
    fail(file, `duplicate package_id "${doc.package_id}"`);
  } else packageIds.add(doc.package_id);

  if (typeof doc.package_version !== "string" || !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(doc.package_version)) {
    fail(file, "package_version must follow semantic version syntax");
  }
  if (!Array.isArray(doc.assets)) {
    fail(file, "assets must be an array");
    continue;
  }
  if (!["scaffold", "active", "deprecated"].includes(doc.status)) {
    fail(file, 'status must be "scaffold", "active" or "deprecated"');
  }

  const safeRuntimeRoot = isSafeRelativeUrlPath(doc.runtime_root) &&
    doc.runtime_root.startsWith("public/assets/");
  const runtimeRoot = safeRuntimeRoot ? path.resolve(root, doc.runtime_root) : "";
  const runtimeRootRelative = runtimeRoot ? path.relative(assetRoot, runtimeRoot) : "..";
  if (!safeRuntimeRoot || runtimeRootRelative === ".." ||
      runtimeRootRelative.startsWith(".." + path.sep) || path.isAbsolute(runtimeRootRelative)) {
    fail(file, "runtime_root must be a safe relative URL path inside public/assets");
  }
  if (runtimeRoot) {
    const expectedRuntimeRoot = path.relative(root, path.dirname(file)).split(path.sep).join("/");
    const actualRuntimeRoot = path.relative(root, runtimeRoot).split(path.sep).join("/");
    if (actualRuntimeRoot !== expectedRuntimeRoot) {
      fail(file, `runtime_root must match its package directory ("${expectedRuntimeRoot}")`);
    }
  }

  for (const asset of doc.assets) {
    assetCount += 1;
    if (!asset || typeof asset !== "object" || Array.isArray(asset)) {
      fail(file, "each assets entry must be an object");
      continue;
    }
    for (const key of ["asset_id", "path", "kind", "status"]) {
      if (typeof asset[key] !== "string" || !asset[key].trim()) fail(file, `asset is missing string field "${key}"`);
    }
    if (typeof asset.asset_id === "string") {
      if (assetIds.has(asset.asset_id)) fail(file, `duplicate asset_id "${asset.asset_id}"`);
      assetIds.add(asset.asset_id);
    }
    if (typeof asset.path !== "string") continue;
    if (!isSafeRelativeUrlPath(asset.path)) {
      fail(file, `unsafe asset path "${asset.path}"`);
      continue;
    }
    if (!runtimeRoot) continue;
    const resolved = path.resolve(runtimeRoot, ...asset.path.split("/"));
    const relativeToRuntimeRoot = path.relative(runtimeRoot, resolved);
    if (relativeToRuntimeRoot === ".." || relativeToRuntimeRoot.startsWith(".." + path.sep) ||
        path.isAbsolute(relativeToRuntimeRoot)) {
      fail(file, `asset path escapes runtime_root: "${asset.path}"`);
      continue;
    }
    const normalized = path.relative(root, resolved).split(path.sep).join("/");
    if (assetPaths.has(normalized)) fail(file, `duplicate asset path "${normalized}"`);
    assetPaths.add(normalized);

    if (!["proposed", "review", "approved", "integrated", "rejected", "retired"].includes(asset.status)) {
      fail(file, `asset "${asset.asset_id}" has an invalid lifecycle status`);
    }
    if (asset.status === "approved" || asset.status === "integrated") {
      const provenance = asset.provenance || {};
      const license = asset.license || {};
      for (const key of ["creator", "acquired_at", "source_url", "proof_reference", "source_sha256"]) {
        if (!provenance[key]) fail(file, `approved asset "${asset.asset_id}" missing provenance.${key}`);
      }
      for (const key of ["name", "url", "attribution"]) {
        if (!license[key]) fail(file, `approved asset "${asset.asset_id}" missing license.${key}`);
      }
      if (!isSha256(provenance.source_sha256)) fail(file, `asset "${asset.asset_id}" provenance.source_sha256 must be SHA-256`);
      if (asset.status === "integrated") {
        if (!isSha256(asset.imported_sha256)) fail(file, `integrated asset "${asset.asset_id}" imported_sha256 must be SHA-256`);
        if (!fs.existsSync(resolved)) fail(file, `integrated asset file does not exist: "${normalized}"`);
      }
    }
  }
}

if (manifestCount === 0) errors.push("no asset manifests found under public/assets");
if (errors.length) {
  console.error(`Asset package validation failed: ${errors.length} issue(s)`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Asset package validation passed: ${manifestCount} manifest(s), ${assetCount} registered asset(s).`);
}
