
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { supabase } from "../../db/supabase.js";
import { getParcel, addParcelEvent } from "../../db/parcel-repository.js";

export function registerCollectParcelTool(server: McpServer) {
  server.registerTool(
    "collect_parcel",
    {
      title: "Collect Parcel",
      description:
        "Record collection of a prepaid or COD-approved parcel.",
      inputSchema: {
        parcel_id: z.string().uuid(),
        collected_by: z.string().min(1).max(100)
      }
    },
    async ({ parcel_id, collected_by }) => {
      try {
        const parcel = await getParcel(parcel_id);

        if (!parcel) {
          throw new Error("Parcel not found.");
        }

        if (parcel.status === "collected") {
          throw new Error("This parcel has already been collected.");
        }

        if (
          parcel.payment_type === "COD" &&
          parcel.status !== "approved"
        ) {
          throw new Error("Resident COD approval is required before collection.");
        }

        if (
          parcel.payment_type === "PREPAID" &&
          parcel.status !== "pending"
        ) {
          throw new Error("This prepaid parcel is not awaiting collection.");
        }

        const now = new Date().toISOString();

        const { data, error } = await supabase
          .from("parcels")
          .update({
            status: "collected",
            collected_at: now,
            updated_at: now
          })
          .eq("id", parcel_id)
          .eq("status", parcel.status)
          .select()
          .maybeSingle();

        if (error) {
          throw new Error(error.message);
        }

        if (!data) {
          throw new Error("Parcel status changed. Please check its latest status.");
        }

        await addParcelEvent(
          parcel_id,
          "parcel_collected",
          `Parcel collected by ${collected_by}`
        );

        return {
          content: [
            {
              type: "text",
              text: `Parcel ${parcel_id} successfully marked as collected.`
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
                : "Parcel collection failed."
            }
          ],
          isError: true
        };
      }
    }
  );
}
