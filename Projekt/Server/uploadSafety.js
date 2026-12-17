const path = require("path");

/** Ein vom Client gewählter Dateiname wird niemals als Pfad verwendet. */

/** Reduziert auf den letzten Bestandteil, sodass `../../app.js` zu `app.js` wird. */
function safeName(input) {
  if (typeof input !== "string") return "";
  const base = path.basename(input.replace(/\\/g, "/"));
  return base
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/^\.+/, "")
    .slice(0, 120);
}

/** Vergleicht den aufgelösten Pfad statt des Strings, weil sich `..` auch über Symlinks einschleichen kann. */
function resolveInside(dir, name) {
  const safe = safeName(name);
  if (!safe) return null;

  const root = path.resolve(dir);
  const full = path.resolve(root, safe);

  // `root + path.sep` verhindert, dass `/files-evil` als `/files` durchgeht.
  if (full !== root && !full.startsWith(root + path.sep)) return null;
  return full;
}

/** Eindeutiger Name statt Originalname, weil sich gleichnamige Uploads sonst überschreiben und ein präparierter Name ein Pfad wäre. */
function storageName(originalName, allowedExtensions) {
  const ext = path.extname(safeName(originalName)).toLowerCase();
  if (!allowedExtensions.includes(ext)) return null;

  const stamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 10);
  return `${stamp}-${rand}${ext}`;
}

module.exports = { safeName, resolveInside, storageName };
