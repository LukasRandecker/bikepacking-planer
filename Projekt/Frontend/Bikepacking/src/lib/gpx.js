/** Portierung von `parseGpx` aus dem Server mit Zeichen fuer Zeichen derselben Rechnung, weil Demo und Server sonst verschiedene Kilometer zeigten. */

/** Wie `limits.fileSize` in `GPX_Upload.js`. */
export const MAX_GPX_BYTES = 10 * 1024 * 1024;

const ALLOWED = [".gpx"];

/** Ersetzt den Namen des Clients wie `storageName()` im Server, damit dieselbe Datei in beiden Betriebsarten gleich aussieht. */
function storageName(originalName) {
  const base = String(originalName || "").replace(/\\/g, "/").split("/").pop() || "";
  const safe = base
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/^\.+/, "")
    .slice(0, 120);

  const dot = safe.lastIndexOf(".");
  const ext = dot > 0 ? safe.slice(dot).toLowerCase() : "";
  if (!ALLOWED.includes(ext)) return null;

  const stamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 10);
  return `${stamp}-${rand}${ext}`;
}

export function parseGpxText(gpxData, fileName) {
  const xml = new DOMParser().parseFromString(gpxData, "text/xml");

  // Der native DOMParser wirft bei kaputten Dateien nicht, sondern liefert ein <parsererror>, und ohne diese Pruefung liefe eine JPEG als Tour mit 0 km durch.
  if (xml.getElementsByTagName("parsererror").length > 0) {
    throw new Error("That file could not be read as GPX.");
  }

  const track = xml.getElementsByTagName("trk")[0];
  const tourName = track?.getElementsByTagName("name")[0]?.textContent || "Unbenannte Tour";

  const trkpts = Array.from(xml.getElementsByTagName("trkpt")).map(pt => ({
    lat: parseFloat(pt.getAttribute("lat")),
    lon: parseFloat(pt.getAttribute("lon")),
    ele: parseFloat(pt.getElementsByTagName("ele")[0]?.textContent || 0)
  })).filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lon));

  let km = 0;
  let hm = 0;
  const haversine = (a, b, c, d) => {
    const R = 6371;
    const toRad = deg => (deg * Math.PI) / 180;
    const dLat = toRad(c - a);
    const dLon = toRad(d - b);
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a)) * Math.cos(toRad(c)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(x));
  };

  for (let i = 1; i < trkpts.length; i++) {
    const p1 = trkpts[i - 1];
    const p2 = trkpts[i];
    km += haversine(p1.lat, p1.lon, p2.lat, p2.lon);
    if (p2.ele > p1.ele) hm += p2.ele - p1.ele;
  }

  return {
    tourName,
    km: km.toFixed(2),
    hm: hm.toFixed(0),
    coordinates: trkpts.map(p => [p.lat, p.lon]),
    fileName
  };
}

/** Prueft Endung und Groesse hier noch einmal, weil das sonst multer auf dem Server tut. */
export async function parseGpxFile(file) {
  if (!file) {
    const err = new Error("No GPX file uploaded.");
    err.status = 400;
    throw err;
  }

  const name = storageName(file.name);
  if (!name) {
    const err = new Error("Only .gpx files are accepted.");
    err.status = 400;
    throw err;
  }

  if (file.size > MAX_GPX_BYTES) {
    const err = new Error("The GPX file is larger than 10 MB.");
    err.status = 413;
    throw err;
  }

  try {
    return parseGpxText(await file.text(), name);
  } catch {
    const err = new Error("That file could not be read as GPX.");
    err.status = 400;
    throw err;
  }
}
