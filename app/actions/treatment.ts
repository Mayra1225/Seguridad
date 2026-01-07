"use server"

import { revalidatePath } from "next/cache"
import { getSupabaseServerClient } from "@/lib/supabase/server"

export async function createTreatmentPlan(formData: FormData) {
  try {
    const supabase = await getSupabaseServerClient()

    const treatmentData = {
      risk_id: formData.get("risk_id") as string,
      strategy: formData.get("strategy") as string,
      justification: formData.get("justification") as string,
      responsible: formData.get("responsible") as string,
      deadline: formData.get("deadline") as string,
      cost_estimate: formData.get("cost_estimate") ? Number.parseFloat(formData.get("cost_estimate") as string) : null,
      status: "planned",
    }

    // Validation
    if (!treatmentData.risk_id || !treatmentData.strategy) {
      return { success: false, error: "Riesgo y estrategia son requeridos" }
    }

    const { data: treatment, error: treatmentError } = await supabase
      .from("treatment_plans")
      .insert(treatmentData)
      .select()
      .single()

    if (treatmentError) {
      console.error("Error creating treatment plan:", treatmentError)
      return { success: false, error: "Error al crear el plan de tratamiento" }
    }

    // Add proposed controls if strategy is mitigate
    const controlsCount = Number.parseInt(formData.get("controls_count") as string) || 0
    if (treatmentData.strategy === "mitigate" && controlsCount > 0) {
      const controlsToInsert = []

      for (let i = 0; i < controlsCount; i++) {
        const controlId = formData.get(`control_${i}_id`) as string
        const controlName = formData.get(`control_${i}_name`) as string
        const controlDescription = formData.get(`control_${i}_description`) as string

        if (controlId && controlName) {
          controlsToInsert.push({
            treatment_plan_id: treatment.id,
            control_id: controlId,
            name: controlName,
            description: controlDescription,
            control_type: "Preventive",
            implementation_status: "proposed",
            effectiveness_expected: 4,
          })
        }
      }

      if (controlsToInsert.length > 0) {
        const { error: controlsError } = await supabase.from("proposed_controls").insert(controlsToInsert)

        if (controlsError) {
          console.error("Error creating controls:", controlsError)
        }
      }
    }

    revalidatePath("/treatment")
    return { success: true, data: treatment }
  } catch (error) {
    console.error("Unexpected error:", error)
    return { success: false, error: "Error inesperado al crear el plan" }
  }
}

export async function updateTreatmentPlan(id: string, formData: FormData) {
  try {
    const supabase = await getSupabaseServerClient()

    const treatmentData = {
      strategy: formData.get("strategy") as string,
      justification: formData.get("justification") as string,
      responsible: formData.get("responsible") as string,
      deadline: formData.get("deadline") as string,
      cost_estimate: formData.get("cost_estimate") ? Number.parseFloat(formData.get("cost_estimate") as string) : null,
      status: formData.get("status") as string,
      updated_at: new Date().toISOString(),
    }

    const { error } = await supabase.from("treatment_plans").update(treatmentData).eq("id", id)

    if (error) {
      console.error("Error updating treatment plan:", error)
      return { success: false, error: "Error al actualizar el plan" }
    }

    revalidatePath("/treatment")
    return { success: true }
  } catch (error) {
    console.error("Unexpected error:", error)
    return { success: false, error: "Error inesperado al actualizar el plan" }
  }
}

export async function deleteTreatmentPlan(id: string) {
  try {
    const supabase = await getSupabaseServerClient()

    const { error } = await supabase.from("treatment_plans").delete().eq("id", id)

    if (error) {
      console.error("Error deleting treatment plan:", error)
      return { success: false, error: "Error al eliminar el plan" }
    }

    revalidatePath("/treatment")
    return { success: true }
  } catch (error) {
    console.error("Unexpected error:", error)
    return { success: false, error: "Error inesperado al eliminar el plan" }
  }
}
