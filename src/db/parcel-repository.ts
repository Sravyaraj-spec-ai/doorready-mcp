
import { supabase } from "./supabase.js";

export type PaymentType = "COD" | "PREPAID";

export interface CreateParcelInput {
  flat_number: string;
  courier_name: string;
  payment_type: PaymentType;
  cod_amount?: number;
}

export async function createParcel(input: CreateParcelInput) {
  const { data, error } = await supabase
    .from("parcels")
    .insert({
      flat_number: input.flat_number,
      courier_name: input.courier_name,
      payment_type: input.payment_type,
      cod_amount: input.payment_type === "COD"
        ? input.cod_amount ?? 0
        : 0,
      status: "pending"
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Could not create parcel: ${error.message}`);
  }

  await supabase.from("parcel_events").insert({
    parcel_id: data.id,
    event_type: "parcel_created",
    description: "Parcel registered"
  });

  return data;
}

export async function getParcel(parcelId: string) {
  const { data, error } = await supabase
    .from("parcels")
    .select("*")
    .eq("id", parcelId)
    .maybeSingle();

  if (error) {
    throw new Error(`Could not retrieve parcel: ${error.message}`);
  }

  return data;
}

export async function addParcelEvent(
  parcelId: string,
  eventType: string,
  description: string
) {
  const { error } = await supabase
    .from("parcel_events")
    .insert({
      parcel_id: parcelId,
      event_type: eventType,
      description
    });

  if (error) {
    throw new Error(`Could not save parcel event: ${error.message}`);
  }
}
