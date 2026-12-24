#!/usr/bin/env node
// Prove the offerability truth gate rejects external/sibling media sources even
// when the filename matches a required manifest slot. No generated media needed.
// This is source-routing QA, not rights clearance or production-image approval.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const requiredFiles = [
  "scripts/validate-prototype.mjs",
  "prototype/data.js",
  "prototype/app.js",
  "prototype/index.html",
  "properties/17-ocean/property.ts",
  "properties/17-ocean/MEDIA-MANIFEST.json",
  "properties/columbus-01/property.ts",
  "properties/columbus-01/MEDIA-MANIFEST.json"
];
const canonical = '../properties/17-ocean/media/01-arrival-coast.webp';
const alternatePaths = [
  ["remote tracking host", "https://tracking.invalid/01-arrival-coast.webp"],
  ["protocol-relative remote host", "//tracking.invalid/01-arrival-coast.webp"],
  ["sibling directory", "../properties/17-ocean/reference/01-arrival-coast.webp"],
  ["other property's media folder", "../properties/columbus-01/media/01-arrival-coast.webp"],
  ["query-string media URL", canonical + "?v=unreviewed"]
];

function validate(tempRoot) {
  return spawnSync(process.execPath, [path.join(tempRoot, "scripts/validate-prototype.mjs")], {
    encoding: "utf8",
    timeout: 15000
  });
}

test("canonical scene sources pass while same-basename unapproved destinations fail closed", () => {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "cinema-source-path-"));
  try {
    for (const rel of requiredFiles) {
      const destination = path.join(tempRoot, rel);
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.copyFileSync(path.join(root, rel), destination);
    }
    const dataFile = path.join(tempRoot, "prototype/data.js");
    const original = fs.readFileSync(dataFile, "utf8");
    const needle = 'image: "' + canonical + '"';
    assert.equal(original.split(needle).length - 1, 1, "fixture targets exactly one known scene");

    const baseline = validate(tempRoot);
    assert.equal(baseline.status, 0, baseline.stderr || baseline.error?.message);
    assert.match(baseline.stdout, /local media paths match MEDIA-MANIFEST\.json/);

    for (const [name, pathValue] of alternatePaths) {
      fs.writeFileSync(dataFile, original.replace(needle, 'image: "' + pathValue + '"'));
      const result = validate(tempRoot);
      assert.equal(result.error, undefined, name + ": validator must execute");
      assert.equal(result.status, 1, name + ": must fail the source gate");
      assert.match(result.stderr, /must use canonical local media path/, name);
    }
  } finally {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
});


// Isolate duplicate detection from image codecs: deterministic fake probe
// executables deliberately approve the test bytes. The production validator
// still requires actual ffmpeg decoding and ffprobe geometry.
test("media gate rejects byte-identical required frames within and across properties", () => {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "cinema-duplicate-media-"));
  try {
    const files = ["scripts/validate-media.mjs",
      "properties/17-ocean/MEDIA-MANIFEST.json",
      "properties/columbus-01/MEDIA-MANIFEST.json"];
    for (const rel of files) {
      const destination = path.join(tempRoot, rel);
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.copyFileSync(path.join(root, rel), destination);
    }
    const bin = path.join(tempRoot, "bin");
    fs.mkdirSync(bin);
    fs.writeFileSync(path.join(bin, "ffmpeg"), "#!/bin/sh\nexit 0\n", { mode: 0o755 });
    fs.writeFileSync(path.join(bin, "ffprobe"), '#!/bin/sh\ncase "$*" in\n*hero-4x5*) echo \'{"streams":[{"width":2048,"height":2560}]}\' ;;\n*) echo \'{"streams":[{"width":2560,"height":1440}]}\' ;;\nesac\n', { mode: 0o755 });
    const scenes = {};
    for (const id of ["17-ocean", "columbus-01"]) {
      const manifest = JSON.parse(fs.readFileSync(path.join(tempRoot, "properties", id, "MEDIA-MANIFEST.json"), "utf8"));
      const dir = path.join(tempRoot, manifest.mediaDirectory);
      fs.mkdirSync(dir, { recursive: true });
      scenes[id] = manifest.requiredFrames.map(base => path.join(dir, base + ".webp"));
      for (const name of [...scenes[id], path.join(dir, manifest.requiredCrop.basename + ".webp")]) {
        fs.writeFileSync(name, "unique fixture: " + name);
      }
    }
    const run = () => spawnSync(process.execPath, [path.join(tempRoot, files[0])], {
      encoding: "utf8", timeout: 30000, env: {...process.env, PATH: bin + path.delimiter + process.env.PATH}
    });
    const baseline = run();
    assert.equal(baseline.status, 0, baseline.stdout + baseline.stderr);
    const [first, second] = scenes["17-ocean"];
    // Linux/static-host requests are case-sensitive; a .WEBP cannot satisfy
    // the renderer's lowercase .webp/.jpg/.jpeg/.png/.avif fallback sequence.
    const uppercase = first.replace(/\.webp$/, ".WEBP");
    fs.renameSync(first, uppercase);
    const wrongCase = run();
    assert.equal(wrongCase.status, 1, wrongCase.stdout + wrongCase.stderr);
    assert.match(wrongCase.stdout, /wrong-case image extensions/);
    assert.match(wrongCase.stdout, /01-arrival-coast\.WEBP/);
    fs.copyFileSync(uppercase, first);
    const ambiguousCase = run();
    assert.equal(ambiguousCase.status, 1, ambiguousCase.stdout + ambiguousCase.stderr);
    assert.match(ambiguousCase.stdout, /ambiguous basenames/);
    fs.unlinkSync(uppercase);
    const restoredCase = run();
    assert.equal(restoredCase.status, 0, restoredCase.stdout + restoredCase.stderr);
    const original = fs.readFileSync(second);
    fs.copyFileSync(first, second);
    const samePack = run();
    assert.equal(samePack.status, 1, samePack.stdout + samePack.stderr);
    assert.match(samePack.stdout, /02-approach-exterior\.webp matches 17-ocean\/01-arrival-coast\.webp/);
    fs.writeFileSync(second, original);
    const cross = scenes["columbus-01"][0];
    fs.copyFileSync(first, cross);
    const crossPack = run();
    assert.equal(crossPack.status, 1, crossPack.stdout + crossPack.stderr);
    assert.match(crossPack.stdout, /01-exterior\.webp matches 17-ocean\/01-arrival-coast\.webp/);
  } finally {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
});
