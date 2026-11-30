
import "dotenv/config";
import express from "express";
import { randomUUID } from "node:crypto";

const app = express();
const PORT = Number(process.env.PORT || 8787);

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "doorready-mcp",
    timestamp: new Date().toISOString()
  });
});

app.get("/", (_req, res) => {
  res.send("DoorReady MCP server is running.");
});

app.listen(PORT, () => {
  console.log(`DoorReady MCP server listening on port ${PORT}`);
});

console.log(`Server instance: ${randomUUID()}`);
