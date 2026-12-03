const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const DIR = path.join(ROOT, "creators");
const SITES = {
  mmf: ["myminifactory.com"],
  cults: ["cults3d.com"],
  ks: ["kickstarter.com"]
};
const LEVELS = ["userlist", "warnlist"];
const HANDLE_RE = /^[A-Za-z0-9._-]{1,100}$/;

const key = a => a.site + ":" + a.handle.toLowerCase();

function readAll() {
  fs.mkdirSync(DIR, { recursive: true });
  return fs.readdirSync(DIR)
    .filter(f => f.endsWith(".json"))
    .sort()
    .map(file => {
      try {
        return { file, rec: JSON.parse(fs.readFileSync(path.join(DIR, file), "utf8")) };
      } catch (e) {
        throw new Error(`${file}: not valid JSON (${e.message})`);
      }
    });
}

function validate(items) {
  const errors = [];
  const seen = new Map();
  for (const { file, rec } of items) {
    if (rec.id !== file.replace(/\.json$/, "")) errors.push(`${file}: "id" must match the file name`);
    if (!LEVELS.includes(rec.level)) errors.push(`${file}: "level" must be userlist or warnlist`);
    if (!Array.isArray(rec.accounts) || !rec.accounts.length) {
      errors.push(`${file}: needs at least one account`);
      continue;
    }
    for (const a of rec.accounts) {
      if (!a || !SITES[a.site]) { errors.push(`${file}: unknown site "${a && a.site}"`); continue; }
      if (!HANDLE_RE.test(a.handle || "")) { errors.push(`${file}: bad handle "${a.handle}"`); continue; }
      const k = key(a);
      if (seen.has(k) && seen.get(k) !== file) errors.push(`${k} is in both ${seen.get(k)} and ${file}`);
      seen.set(k, file);
    }
  }
  return errors;
}

// Reads every creator file, validates, and writes lists.json. Throws if anything is wrong,
// so a bad record can never replace the last good lists.json.
function build() {
  const items = readAll();
  const errors = validate(items);
  if (errors.length) throw new Error(errors.join("\n"));
  const out = { version: 1, userlist: [], warnlist: [] };
  for (const { rec } of items) for (const a of rec.accounts) out[rec.level].push(key(a));
  out.userlist = [...new Set(out.userlist)].sort();
  out.warnlist = [...new Set(out.warnlist)].sort();
  fs.writeFileSync(path.join(ROOT, "lists.json"), JSON.stringify(out, null, 2) + "\n");
  return out;
}

function parseProfileUrl(raw) {
  let u;
  try { u = new URL(String(raw).trim()); } catch (e) { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  const host = u.hostname.toLowerCase().replace(/^www\./, "");
  const site = Object.keys(SITES).find(s => SITES[s].some(d => host === d || host.endsWith("." + d)));
  if (!site) return null;
  const m = u.pathname.match(/\/(?:users|profile)\/([^\/?#]+)/i);
  if (!m) return null;
  let handle;
  try { handle = decodeURIComponent(m[1]); } catch (e) { return null; }
  handle = handle.replace(/^@/, "");
  if (!HANDLE_RE.test(handle)) return null;
  return { site, handle: handle.toLowerCase() };
}

module.exports = { ROOT, DIR, SITES, LEVELS, key, readAll, validate, build, parseProfileUrl };
