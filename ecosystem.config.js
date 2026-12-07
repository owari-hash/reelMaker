module.exports = {
  apps: [
    {
      name: "reel-maker-mcp",
      script: "mcp-server.mjs",
      args: "--http",
      env: {
        NODE_ENV: "production",
        PORT: 9001,
      },
    },
  ],
};
