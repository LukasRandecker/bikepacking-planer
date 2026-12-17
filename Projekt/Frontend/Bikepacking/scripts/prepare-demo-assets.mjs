/** Kopiert catalog.json und erzeugt openapi.json aus den Server-Routen, wobei ohne `swagger-jsdoc` (wie auf einem reinen Frontend-Build-Server) die eingecheckte openapi.json stehen bleibt. */

import { createRequire } from "node:module";
import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const frontend = resolve(here, "..");
const server = resolve(frontend, "../../Server");
const publicDir = resolve(frontend, "public");

async function copyCatalog() {
  const from = resolve(server, "data/catalog.json");
  const to = resolve(publicDir, "catalog.json");
  await copyFile(from, to);
  console.log(`catalog.json  copied from ${from}`);
}

async function buildOpenApi() {
  const to = resolve(publicDir, "openapi.json");

  let swaggerJsdoc;
  try {
    swaggerJsdoc = createRequire(resolve(server, "package.json"))("swagger-jsdoc");
  } catch {
    console.log("openapi.json  kept as committed — swagger-jsdoc is not installed here");
    return;
  }

  // Dieselbe Definition wie in `Server/swagger.js`, aber ohne `servers`-Eintrag, weil localhost in einer oeffentlichen Datei falsch waere.
  const spec = swaggerJsdoc({
    definition: {
      openapi: "3.0.0",
      info: {
        title: "Bikepacking API",
        description:
          "Routes of the Express server in Projekt/Server. Generated from the " +
          "same JSDoc comments the running server serves as Swagger UI under /docs.",
        version: "1.0.0",
      },
    },
    apis: [resolve(server, "routes/bikepacking/*.js").replace(/\\/g, "/")],
  });

  const paths = Object.keys(spec.paths || {}).length;
  if (paths === 0) {
    console.log("openapi.json  kept as committed — no routes were found to describe");
    return;
  }

  await writeFile(to, `${JSON.stringify(spec, null, 2)}\n`, "utf8");
  console.log(`openapi.json  generated, ${paths} paths`);
}

await mkdir(publicDir, { recursive: true });
await copyCatalog();
await buildOpenApi();
