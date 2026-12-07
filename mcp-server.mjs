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

function createReelMcpServer() {
  const server = new McpServer({
    name: "reel-maker",
    version: "1.0.0",
  });

  server.tool(
    "list_reels",
    "List Remotion compositions in src/Root.tsx and rendered MP4 files in out/",
    {},
    async () => {
      const rootFile = path.join(__dirname, "src", "Root.tsx");
      const rootSrc = fs.existsSync(rootFile)
        ? fs.readFileSync(rootFile, "utf8")
        : "";
      const compMatches = [...rootSrc.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);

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
              };
            })
        : [];

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              { compositions: compMatches, renderedFiles: outputs },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  server.tool(
    "generate_sfx",
    "Regenerate the mastered 124 BPM electronic beat + cinematic SFX WAV track (public/eplug-sfx.wav)",
    {},
    async () => {
      const { stdout, stderr } = await execFileAsync(
        process.execPath,
        [path.join(__dirname, "scripts", "generate-sfx.mjs")],
        { cwd: __dirname, timeout: 60000 }
      );
      return {
        content: [
          {
            type: "text",
            text: `SFX generated successfully.\n${stdout || ""}${stderr || ""}`.trim(),
          },
        ],
      };
    }
  );

  server.tool(
    "render_reel",
    "Render a Remotion Reel composition to an MP4 file inside out/",
    {
      compositionId: z
        .string()
        .default("EplugReel")
        .describe("Composition ID defined in src/Root.tsx"),
      outputFile: z
        .string()
        .default("eplug-reel.mp4")
        .describe("Output filename inside out/ (e.g. eplug-reel.mp4)"),
    },
    async ({ compositionId, outputFile }) => {
      const safeName = path.basename(outputFile).replace(/[^a-zA-Z0-9._-]/g, "_");
      const outRel = path.join("out", safeName);
      const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";

      const { stdout, stderr } = await execFileAsync(
        npxCmd,
        ["remotion", "render", "src/index.ts", compositionId, outRel],
        { cwd: __dirname, timeout: 180000 }
      );

      const fullOut = path.join(__dirname, outRel);
      const sizeMB = fs.existsSync(fullOut)
        ? Number((fs.statSync(fullOut).size / (1024 * 1024)).toFixed(2))
        : null;

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                compositionId,
                outputPath: fullOut,
                sizeMB,
                tail: `${stdout}\n${stderr}`.slice(-500),
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  return server;
}

async function startHttp() {
  const httpServer = http.createServer(async (req, res) => {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    if (url.pathname === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: true, service: "reel-maker-mcp", port: PORT }));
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
