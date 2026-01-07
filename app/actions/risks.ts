"use server"

import { revalidatePath } from "next/cache"
import { getSupabaseServerClient } from "@/lib/supabase/server"

export async function createRisk(formData: FormData) {
  try {
    const supabase = await getSupabaseServerClient()

    const probability = Number.parseInt(formData.get("probability") as string)
    const impact = Number.parseInt(formData.get("impact") as string)

    const riskData = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      asset_id: formData.get("asset_id") as string,
      threat_id: formData.get("threat_id") as string,
      vulnerability_id: formData.get("vulnerability_id") as string,
      probability,
      impact,
      status: "identified",
    }

    // Validation
    if (!riskData.name || !riskData.asset_id || !riskData.threat_id || !riskData.vulnerability_id) {
      return { success: false, error: "Todos los campos obligatorios deben ser completados" }
    }

    if (probability < 1 || probability > 5 || impact < 1 || impact > 5) {
      return { success: false, error: "Probabilidad e impacto deben estar entre 1 y 5" }
    }

    const { data: risk, error: riskError } = await supabase.from("risks").insert(riskData).select().single()

    if (riskError) {
      console.error("Error creating risk:", riskError)
      return { success: false, error: "Error al crear el riesgo" }
    }

    // Associate existing controls if any
    const controls = formData.getAll("controls")
    if (controls.length > 0) {
      const controlLinks = controls.map((controlId) => ({
        risk_id: risk.id,
        control_id: controlId as string,
      }))

      await supabase.from("risk_controls").insert(controlLinks)
    }

    revalidatePath("/risks")
    return { success: true, data: risk }
  } catch (error) {
    console.error("Unexpected error:", error)
    return { success: false, error: "Error inesperado al crear el riesgo" }
  }
}

export async function updateRisk(id: string, formData: FormData) {
  try {
    const supabase = await getSupabaseServerClient()

    const probability = Number.parseInt(formData.get("probability") as string)
    const impact = Number.parseInt(formData.get("impact") as string)

    const riskData = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      asset_id: formData.get("asset_id") as string,
      threat_id: formData.get("threat_id") as string,
      vulnerability_id: formData.get("vulnerability_id") as string,
      probability,
      impact,
      status: formData.get("status") as string,
      updated_at: new Date().toISOString(),
    }

    // Validation
    if (!riskData.name || !riskData.asset_id || !riskData.threat_id || !riskData.vulnerability_id) {
      return { success: false, error: "Todos los campos obligatorios deben ser completados" }
    }

    if (probability < 1 || probability > 5 || impact < 1 || impact > 5) {
      return { success: false, error: "Probabilidad e impacto deben estar entre 1 y 5" }
    }

    const { error } = await supabase.from("risks").update(riskData).eq("id", id)

    if (error) {
      console.error("Error updating risk:", error)
      return { success: false, error: "Error al actualizar el riesgo" }
    }

    revalidatePath("/risks")
    return { success: true }
  } catch (error) {
    console.error("Unexpected error:", error)
    return { success: false, error: "Error inesperado al actualizar el riesgo" }
  }
}

export async function deleteRisk(id: string) {
  try {
    const supabase = await getSupabaseServerClient()

    const { error } = await supabase.from("risks").delete().eq("id", id)

    if (error) {
      console.error("Error deleting risk:", error)
      return { success: false, error: "Error al eliminar el riesgo" }
    }

    revalidatePath("/risks")
    return { success: true }
  } catch (error) {
    console.error("Unexpected error:", error)
    return { success: false, error: "Error inesperado al eliminar el riesgo" }
  }
}
