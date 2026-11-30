
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { createParcel } from "../../db/parcel-repository.js";

export function registerCreateParcelTool(server: McpServer) {
  server.registerTool(
    "create_parcel",
    {
      title: "Create Parcel",
      description:
        "Register a new parcel for an apartment resident.",
      inputSchema: {
        flat_number: z.string().min(1).max(30),
        courier_name: z.string().min(1).max(100),
        payment_type: z.enum(["COD", "PREPAID"]),
        cod_amount: z.number().min(0).optional()
      }
    },
    async ({ flat_number, courier_name, payment_type, cod_amount }) => {
      if (payment_type === "COD" && cod_amount === undefined) {
        return {
          content: [
            {
              type: "text",
              text: "COD amount is required for cash-on-delivery parcels."
            }
          ],
          isError: true
        };
      }

      if (payment_type === "PREPAID" && cod_amount !== undefined) {
        return {
          content: [
            {
              type: "text",
              text: "Prepaid parcels must not include a COD amount."
            }
          ],
          isError: true
        };
      }

      try {
        const parcel = await createParcel({
          flat_number,
          courier_name,
          payment_type,
          cod_amount
        });

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(parcel, null, 2)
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
                : "Parcel creation failed."
            }
          ],
          isError: true
        };
      }
    }
  );
}
