import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 9001);

const REELS_DIR = path.join(__dirname, "reels");
const THEMES = ["electric", "bold", "clean", "midnight", "sunset", "terminal"];
const SCENE_TYPES = ["hook", "statement", "stat", "steps", "features", "connect", "icon", "map", "charge", "phone", "media", "code", "compare", "quote", "cta"];
const REQUIRED_FIELDS = {
  hook: ["title"],
  statement: ["title"],
  stat: ["value", "label"],
  steps: ["title", "steps"],
  features: ["title", "items"],
  phone: ["title", "image"],
  media: ["src"],
  code: ["title", "code"],
  compare: ["before", "after"],
  quote: ["quote"],
  cta: ["title"],
  connect: ["title"],
  icon: ["title", "icon"],
  map: ["title"],
  charge: ["title"],
};

function listSpecs() {
  if (!fs.existsSync(REELS_DIR)) return [];
  const files = fs.readdirSync(REELS_DIR, { recursive: true }).map(String).filter((f) => f.endsWith(".json"));
  return files
    .map((f) => f.split(path.sep).join("/"))
    .map((f) => {
      const id = f.slice(0, -5).replace(/[^a-zA-Z0-9-]/g, "-");
      try {
        const spec = JSON.parse(fs.readFileSync(path.join(REELS_DIR, f), "utf8"));
        return {
          id,
          file: f,
          title: spec.title ?? id,
          theme: spec.theme ?? "electric",
          scenes: (spec.scenes ?? []).map((sc) => sc.type),
        };
      } catch (err) {
        return { id, error: String(err?.message || err) };
      }
    });
}

function getReelsSummary() {
  const rootFile = path.join(__dirname, "src", "Root.tsx");
  const rootSrc = fs.existsSync(rootFile) ? fs.readFileSync(rootFile, "utf8") : "";
  const legacy = [...rootSrc.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);

  const outDir = path.join(__dirname, "out");
  const outputs = fs.existsSync(outDir)
    ? fs
        .readdirSync(outDir)
        .filter((f) => f.endsWith(".mp4"))
        .map((f) => {
          const stat = fs.statSync(path.join(outDir, f));
          return {
            file: f,
            path: path.join(outDir, f),
            sizeMB: Number((stat.size / (1024 * 1024)).toFixed(2)),
            updatedAt: stat.mtime.toISOString(),
          };
        })
    : [];

  return {
    reels: listSpecs(),
    themes: THEMES,
    sceneTypes: SCENE_TYPES,
    otherCompositions: legacy,
    renderedFiles: outputs,
  };
}

function safeId(id) {
  const clean = String(id || "")
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  if (!clean) throw new Error("Invalid reel id");
  return clean;
}

/** Light validation so a bad spec fails here with a clear message, not mid-render. */
function validateSpec(spec) {
  const errors = [];
  if (!spec || typeof spec !== "object") return ["spec must be an object"];
  if (spec.theme && !THEMES.includes(spec.theme)) {
    errors.push(`unknown theme "${spec.theme}" (use ${THEMES.join(", ")})`);
  }
  if (!Array.isArray(spec.scenes) || spec.scenes.length === 0) errors.push("scenes must be a non-empty array");
  (spec.scenes || []).forEach((sc, i) => {
    if (!SCENE_TYPES.includes(sc?.type)) {
      errors.push(`scenes[${i}].type "${sc?.type}" is not one of ${SCENE_TYPES.join(", ")}`);
      return;
    }
    for (const k of REQUIRED_FIELDS[sc.type]) {
      if (sc[k] === undefined) errors.push(`scenes[${i}] (${sc.type}) is missing "${k}"`);
    }
    for (const k of ["voiceover", "backdrop", "image", "src"]) {
      if (typeof sc[k] === "string" && !fs.existsSync(path.join(__dirname, "public", sc[k]))) {
        errors.push(`scenes[${i}].${k}: public/${sc[k]} not found`);
      }
    }
  });
  for (const k of ["music", "voiceover"]) {
    const src = spec[k]?.src;
    if (src && !fs.existsSync(path.join(__dirname, "public", src))) errors.push(`${k}.src: public/${src} not found`);
  }
  return errors;
}

function assertValid(spec) {
  const errors = validateSpec(spec);
  if (errors.length) throw new Error(`Spec is invalid:\n- ${errors.join("\n- ")}`);
}

function saveSpec(id, spec) {
  assertValid(spec);
  const clean = safeId(id);
  fs.mkdirSync(REELS_DIR, { recursive: true });
  fs.writeFileSync(path.join(REELS_DIR, `${clean}.json`), JSON.stringify(spec, null, 2) + "\n");
  return clean;
}

function readSpec(id) {
  const direct = path.join(REELS_DIR, `${safeId(id)}.json`);
  const nested = listSpecs().find((r) => r.id === id)?.file;
  const file = fs.existsSync(direct) ? direct : nested ? path.join(REELS_DIR, nested) : direct;
  if (!fs.existsSync(file)) throw new Error(`No reel "${id}" in reels/`);
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function readGuide() {
  return fs.readFileSync(path.join(__dirname, "REELS.md"), "utf8");
}

async function runGenerateSfx() {
  const { stdout, stderr } = await execFileAsync(
    process.execPath,
    [path.join(__dirname, "scripts", "generate-sfx.mjs")],
    { cwd: __dirname, timeout: 60000 }
  );
  return `SFX generated successfully.\n${stdout || ""}${stderr || ""}`.trim();
}

async function runRenderReel({ compositionId = "eplug-promo", spec, outputFile } = {}) {
  let target = compositionId;
  let tmpSpec = null;
  if (spec) {
    assertValid(spec);
    tmpSpec = path.join(__dirname, "out", `.spec-${Date.now()}.json`);
    fs.mkdirSync(path.dirname(tmpSpec), { recursive: true });
    fs.writeFileSync(tmpSpec, JSON.stringify(spec));
    target = tmpSpec;
  }
  const base = path
    .basename(outputFile || `${spec ? "custom-reel" : compositionId}.mp4`)
    .replace(/[^a-zA-Z0-9._-]/g, "_");
  const outRel = path.join("out", base.endsWith(".mp4") ? base : `${base}.mp4`);

  try {
    const { stdout, stderr } = await execFileAsync(
      process.execPath,
      [path.join(__dirname, "scripts", "render.mjs"), target, outRel],
      { cwd: __dirname, timeout: 900000, maxBuffer: 32 * 1024 * 1024 }
    );
    const fullOut = path.join(__dirname, outRel);
    const sizeMB = fs.existsSync(fullOut)
      ? Number((fs.statSync(fullOut).size / (1024 * 1024)).toFixed(2))
      : null;
    return {
      success: true,
      compositionId: spec ? "Reel (inline spec)" : compositionId,
      file: path.basename(outRel),
      outputPath: fullOut,
      sizeMB,
      tail: `${stdout}\n${stderr}`.slice(-500),
    };
  } finally {
    if (tmpSpec) fs.rmSync(tmpSpec, { force: true });
  }
}

/** Brief -> ElevenLabs voice -> timed captions -> one reel per design -> productions/<id>/. */
async function runProduce({ brief, briefId, render = true, only }) {
  let file;
  if (brief) {
    const id = safeId(brief.id || briefId || "reel");
    file = path.join(__dirname, "briefs", `${id}.json`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ ...brief, id }, null, 2) + "\n");
  } else {
    file = path.join(__dirname, "briefs", `${safeId(briefId)}.json`);
    if (!fs.existsSync(file)) throw new Error(`No brief briefs/${briefId}.json`);
  }
  const args = [path.join(__dirname, "scripts", "produce.mjs"), file];
  if (!render) args.push("--no-render");
  if (only) args.push(`--only=${only}`);
  const { stdout, stderr } = await execFileAsync(process.execPath, args, {
    cwd: __dirname,
    timeout: 3600000,
    maxBuffer: 64 * 1024 * 1024,
  });
  const id = path.basename(file, ".json");
  const dir = path.join(__dirname, "productions", id);
  return {
    success: true,
    folder: dir,
    files: fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => !f.startsWith(".")) : [],
    log: `${stdout}\n${stderr}`
      .split("\n")
      .filter((l) => l.startsWith("["))
      .join("\n"),
  };
}

const text = (t) => ({ content: [{ type: "text", text: typeof t === "string" ? t : JSON.stringify(t, null, 2) }] });

function createReelMcpServer() {
  const server = new McpServer({
    name: "reel-maker",
    version: "2.0.0",
  });

  server.tool(
    "list_reels",
    "List reel specs in reels/, available themes and scene types, and rendered MP4s in out/",
    {},
    async () => text(getReelsSummary())
  );

  server.tool(
    "get_reel_guide",
    "Read the reel spec format: themes, scene types and their fields, text markup, tips. Read this before writing a spec.",
    {},
    async () => text(readGuide())
  );

  server.tool(
    "get_reel_spec",
    "Read an existing reel spec from reels/<id>.json (a good starting point for a new one)",
    { id: z.string().describe("Reel id, e.g. eplug-promo") },
    async ({ id }) => text(readSpec(id))
  );

  server.tool(
    "save_reel_spec",
    "Create or overwrite reels/<id>.json. It then shows up in Remotion Studio and can be rendered by id.",
    {
      id: z.string().describe("Reel id (lowercase, dashes); becomes the file name and composition id"),
      spec: z.record(z.any()).describe("Reel spec object, see get_reel_guide"),
    },
    async ({ id, spec }) => {
      const saved = saveSpec(id, spec);
      return text(`Saved reels/${saved}.json. Render it with render_reel { "compositionId": "${saved}" }.`);
    }
  );

  server.tool(
    "produce_reel",
    "Full pipeline: ElevenLabs voice from a script (or existing audio), word-timed subtitles, one reel per design, rendered into productions/<id>/. Pass a new brief object (saved to briefs/) or the id of an existing brief. See the Briefs section of get_reel_guide.",
    {
      brief: z.record(z.any()).optional().describe("Brief object: { id, script, voice?, audio?, brand, music?, designs: [{ name, theme, scenes }] }"),
      briefId: z.string().optional().describe("Id of an existing briefs/<id>.json"),
      render: z.boolean().default(true).describe("false = only voice, captions and specs"),
      only: z.string().optional().describe("Render just this design name"),
    },
    async (args) => text(await runProduce(args))
  );

  server.tool(
    "generate_sfx",
    "Regenerate the mastered 124 BPM electronic beat + cinematic SFX WAV track (public/eplug-sfx.wav)",
    {},
    async () => text(await runGenerateSfx())
  );

  server.tool(
    "render_reel",
    "Render a reel to MP4 in out/. Pass compositionId (a reels/ id) or an inline spec.",
    {
      compositionId: z.string().default("eplug-promo").describe("Reel id from list_reels"),
      spec: z.record(z.any()).optional().describe("Inline reel spec to render without saving it"),
      outputFile: z.string().optional().describe("Output filename inside out/ (e.g. my-reel.mp4)"),
    },
    async ({ compositionId, spec, outputFile }) => text(await runRenderReel({ compositionId, spec, outputFile }))
  );

  return server;
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  return raw ? JSON.parse(raw) : {};
}

function sendJson(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

async function startHttp() {
  const httpServer = http.createServer(async (req, res) => {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    if (url.pathname === "/health") {
      sendJson(res, 200, { ok: true, service: "reel-maker-mcp", port: PORT });
      return;
    }

    if (url.pathname === "/api/reels" && req.method === "GET") {
      sendJson(res, 200, getReelsSummary());
      return;
    }

    if (url.pathname === "/api/reels/guide" && req.method === "GET") {
      res.writeHead(200, { "Content-Type": "text/markdown; charset=utf-8" });
      res.end(readGuide());
      return;
    }

    const specMatch = /^\/api\/reels\/spec\/([a-zA-Z0-9-]+)$/.exec(url.pathname);
    if (specMatch && (req.method === "GET" || req.method === "PUT")) {
      try {
        if (req.method === "GET") {
          sendJson(res, 200, readSpec(specMatch[1]));
        } else {
          const body = await readJsonBody(req);
          sendJson(res, 200, { success: true, id: saveSpec(specMatch[1], body.spec ?? body) });
        }
      } catch (err) {
        sendJson(res, 400, { success: false, error: err?.message || String(err) });
      }
      return;
    }

    if (url.pathname === "/api/reels/produce" && req.method === "POST") {
      try {
        const body = await readJsonBody(req);
        sendJson(res, 200, await runProduce(body));
      } catch (err) {
        sendJson(res, 500, { success: false, error: err?.message || String(err) });
      }
      return;
    }

    if (url.pathname === "/api/reels/sfx" && req.method === "POST") {
      try {
        sendJson(res, 200, { success: true, message: await runGenerateSfx() });
      } catch (err) {
        sendJson(res, 500, { success: false, error: err?.message || String(err) });
      }
      return;
    }

    if (url.pathname === "/api/reels/render" && req.method === "POST") {
      try {
        const body = await readJsonBody(req);
        const result = await runRenderReel({
          compositionId: body.compositionId || "eplug-promo",
          spec: body.spec,
          outputFile: body.outputFile,
        });
        sendJson(res, 200, result);
      } catch (err) {
        sendJson(res, 500, { success: false, error: err?.message || String(err) });
      }
      return;
    }

    if (url.pathname.startsWith("/api/reels/file/") && req.method === "GET") {
      const safeName = path.basename(decodeURIComponent(url.pathname.slice("/api/reels/file/".length)));
      const filePath = path.join(__dirname, "out", safeName);
      if (!safeName.endsWith(".mp4") || !fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end("Not Found");
        return;
      }
      const stat = fs.statSync(filePath);
      res.writeHead(200, {
        "Content-Type": "video/mp4",
        "Content-Length": String(stat.size),
        "Accept-Ranges": "bytes",
      });
      fs.createReadStream(filePath).pipe(res);
      return;
    }

    if (url.pathname === "/mcp") {
      const server = createReelMcpServer();
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
      });
      res.on("close", () => {
        transport.close().catch(() => {});
        server.close().catch(() => {});
      });
      await server.connect(transport);
      await transport.handleRequest(req, res);
      return;
    }

    res.writeHead(404);
    res.end("Not Found");
  });

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Reel Maker MCP HTTP server listening on http://0.0.0.0:${PORT}/mcp`);
  });
}

async function startStdio() {
  const server = createReelMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

if (process.argv.includes("--http")) {
  startHttp().catch((err) => {
    console.error(err);
    process.exit(1);
  });
} else {
  startStdio().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
