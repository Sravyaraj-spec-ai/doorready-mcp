
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { registerCreateParcelTool } from "./tools/create-parcel.js";
import { registerApproveCodTool } from "./tools/approve-cod.js";
import { registerTrackParcelTool } from "./tools/track-parcel.js";
import { registerCollectParcelTool } from "./tools/collect-parcel.js";

export function createDoorReadyMcpServer() {
  const server = new McpServer({
    name: "doorready-mcp",
    version: "1.0.0"
  });

  registerCreateParcelTool(server);
  registerApproveCodTool(server);
  registerTrackParcelTool(server);
  registerCollectParcelTool(server);

  return server;
}
