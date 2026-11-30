
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { supabase } from "../../db/supabase.js";
import { getParcel } from "../../db/parcel-repository.js";

export function registerTrackParcelTool(server: McpServer) {
  server.registerTool(
    "track_parcel",
    {
      title: "Track Parcel",
      description:
        "Retrieve a parcel's current status and delivery event history.",
      inputSchema: {
        parcel_id: z.string().uuid()
      }
    },
    async ({ parcel_id }) => {
      try {
        const parcel = await getParcel(parcel_id);

        if (!parcel) {
          throw new Error("Parcel not found.");
        }

        const { data: events, error } = await supabase
          .from("parcel_events")
          .select("event_type, description, created_at")
          .eq("parcel_id", parcel_id)
          .order("created_at", { ascending: true });

        if (error) {
          throw new Error(error.message);
        }

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                { parcel, events },
                null,
                2
              )
            }
          ]
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: error instanceof Error
                ? error.message
                : "Parcel tracking failed."
            }
          ],
          isError: true
        };
      }
    }
  );
}
