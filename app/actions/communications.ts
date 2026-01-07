"use server"

import { getSupabaseServerClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function createCommunication(formData: FormData) {
  const supabase = await getSupabaseServerClient()

  const communication = {
    risk_id: Number.parseInt(formData.get("risk_id") as string),
    recipient: formData.get("recipient") as string,
    channel: formData.get("channel") as string,
    communication_date: formData.get("communication_date") as string,
    message: formData.get("message") as string,
    response: (formData.get("response") as string) || null,
    status: formData.get("status") as string,
  }

  const { error } = await supabase.from("risk_communications").insert(communication)

  if (error) {
    return { success: false, error: error.message }
  }

  revalidatePath("/communications")
  return { success: true }
}

export async function updateCommunication(id: number, formData: FormData) {
  const supabase = await getSupabaseServerClient()

  const communication = {
    risk_id: Number.parseInt(formData.get("risk_id") as string),
    recipient: formData.get("recipient") as string,
    channel: formData.get("channel") as string,
    communication_date: formData.get("communication_date") as string,
    message: formData.get("message") as string,
    response: (formData.get("response") as string) || null,
    status: formData.get("status") as string,
  }

  const { error } = await supabase.from("risk_communications").update(communication).eq("id", id)

  if (error) {
    return { success: false, error: error.message }
  }

  revalidatePath("/communications")
  return { success: true }
}

export async function deleteCommunication(id: number) {
  const supabase = await getSupabaseServerClient()

  const { error } = await supabase.from("risk_communications").delete().eq("id", id)

  if (error) {
    return { success: false, error: error.message }
  }

  revalidatePath("/communications")
  return { success: true }
}
