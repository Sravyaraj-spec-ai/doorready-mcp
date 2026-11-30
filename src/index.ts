
import "dotenv/config";
import express from "express";
import { handleMcpRequest } from "./mcp/transport.js";
import { verifyBearerToken } from "./auth/verify-token.js";

const app = express();
const PORT = Number(process.env.PORT || 8787);

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "doorready-mcp"
  });
});

app.get("/", (_req, res) => {
  res.send("DoorReady MCP server is running.");
});

app.all("/mcp", verifyBearerToken, async (req, res) => {
  await handleMcpRequest(req, res);
});

app.listen(PORT, () => {
  console.log(`DoorReady MCP server listening on port ${PORT}`);
});
