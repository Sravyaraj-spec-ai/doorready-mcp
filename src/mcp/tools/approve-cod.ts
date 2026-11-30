
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { supabase } from "../../db/supabase.js";
import { getParcel, addParcelEvent } from "../../db/parcel-repository.js";

export function registerApproveCodTool(server: McpServer) {
  server.registerTool(
    "approve_cod_parcel",
    {
      title: "Approve COD Parcel",
      description:
        "Record a resident's approval or rejection of a cash-on-delivery parcel.",
      inputSchema: {
        parcel_id: z.string().uuid(),
        decision: z.enum(["approved", "rejected"]),
        decided_by: z.string().min(1).max(100)
      }
    },
    async ({ parcel_id, decision, decided_by }) => {
      try {
        const parcel = await getParcel(parcel_id);

        if (!parcel) {
          throw new Error("Parcel not found.");
        }

        if (parcel.payment_type !== "COD") {
          throw new Error("This parcel is not a COD parcel.");
        }

        if (parcel.status !== "pending") {
          throw new Error("This parcel is no longer awaiting approval.");
        }

        const { error } = await supabase
          .from("cod_approvals")
          .insert({
            parcel_id,
            decision,
            decided_by
          });

        if (error) {
          throw new Error(error.message);
        }

        const newStatus = decision === "approved"
          ? "approved"
          : "rejected";

        const { error: updateError } = await supabase
          .from("parcels")
          .update({
            status: newStatus,
            updated_at: new Date().toISOString()
          })
          .eq("id", parcel_id)
          .eq("status", "pending");

        if (updateError) {
          throw new Error(updateError.message);
        }

        await addParcelEvent(
          parcel_id,
          `cod_${decision}`,
          `COD ${decision} by ${decided_by}`
        );

        return {
          content: [
            {
              type: "text",
              text: `Parcel ${parcel_id}: COD ${decision}.`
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
                : "COD approval failed."
            }
          ],
          isError: true
        };
      }
    }
  );
}
