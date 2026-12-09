import fs from 'fs';
import path from 'path';

const CONTENT_DIR = path.join(process.cwd(), 'content');

export const CONTENT_KEYS = ['site', 'home', 'features', 'guides', 'hardware', 'install', 'legal'];
export const PAGE_KEYS = ['home', 'features', 'guides', 'hardware', 'install', 'legal'];

export function isValidKey(key) {
  return CONTENT_KEYS.includes(key);
}

const liveFile = (key) => path.join(CONTENT_DIR, `${key}.json`);
const draftFile = (key) => path.join(CONTENT_DIR, `.draft-${key}.json`);
const metaFile = () => path.join(CONTENT_DIR, '_meta.json');

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}
function writeJson(file, data) {
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n');
  fs.renameSync(tmp, file);
}

export function getContent(key) {
  return JSON.parse(fs.readFileSync(liveFile(key), 'utf8'));
}

export function getDraft(key) {
  return fs.existsSync(draftFile(key)) ? readJson(draftFile(key), null) : null;
}

// What the admin edits / preview shows: draft when one exists, else live.
export function getEditable(key) {
  return getDraft(key) ?? getContent(key);
}

export function hasDraft(key) {
  return fs.existsSync(draftFile(key));
}

export function saveDraft(key, data) {
  writeJson(draftFile(key), data);
}

export function saveContent(key, data) {
  writeJson(liveFile(key), data);
}

export function publishDraft(key) {
  const d = getDraft(key);
  if (d === null) return false;
  saveContent(key, d);
  fs.unlinkSync(draftFile(key));
  bumpRevision(key);
  return true;
}

export function discardDraft(key) {
  if (fs.existsSync(draftFile(key))) { fs.unlinkSync(draftFile(key)); return true; }
  return false;
}

export function getMeta() {
  return readJson(metaFile(), { revisions: {}, log: [] });
}

export function bumpRevision(key, note = '') {
  const meta = getMeta();
  meta.revisions[key] = (meta.revisions[key] || 0) + 1;
  meta.log = [{ at: new Date().toISOString(), key, rev: meta.revisions[key], note }].concat(meta.log || []).slice(0, 50);
  writeJson(metaFile(), meta);
  return meta;
}

export function getAllContent() {
  return Object.fromEntries(CONTENT_KEYS.map((k) => [k, getContent(k)]));
}
