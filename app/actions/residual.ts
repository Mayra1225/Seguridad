"use server"

import { revalidatePath } from "next/cache"
import { getSupabaseServerClient } from "@/lib/supabase/server"

export async function createResidualRisk(formData: FormData) {
  try {
    const supabase = await getSupabaseServerClient()

    const residualProbability = Number.parseInt(formData.get("residual_probability") as string)
    const residualImpact = Number.parseInt(formData.get("residual_impact") as string)

    const residualData = {
      risk_id: formData.get("risk_id") as string,
      treatment_plan_id: formData.get("treatment_plan_id") as string,
      residual_probability: residualProbability,
      residual_impact: residualImpact,
      acceptable: formData.get("acceptable") === "true",
      notes: formData.get("notes") as string,
    }

    // Validation
    if (!residualData.risk_id || !residualData.treatment_plan_id) {
      return { success: false, error: "Riesgo y tratamiento son requeridos" }
    }

    if (residualProbability < 1 || residualProbability > 5 || residualImpact < 1 || residualImpact > 5) {
      return { success: false, error: "Probabilidad e impacto deben estar entre 1 y 5" }
    }

    const { data, error } = await supabase.from("residual_risks").insert(residualData).select().single()

    if (error) {
      console.error("Error creating residual risk:", error)
      return { success: false, error: "Error al evaluar el riesgo residual" }
    }

    revalidatePath("/residual")
    return { success: true, data }
  } catch (error) {
    console.error("Unexpected error:", error)
    return { success: false, error: "Error inesperado al evaluar el riesgo residual" }
  }
}

export async function updateResidualRisk(id: string, formData: FormData) {
  try {
    const supabase = await getSupabaseServerClient()

    const residualProbability = Number.parseInt(formData.get("residual_probability") as string)
    const residualImpact = Number.parseInt(formData.get("residual_impact") as string)

    const residualData = {
      residual_probability: residualProbability,
      residual_impact: residualImpact,
      acceptable: formData.get("acceptable") === "true",
      notes: formData.get("notes") as string,
      updated_at: new Date().toISOString(),
    }

    if (residualProbability < 1 || residualProbability > 5 || residualImpact < 1 || residualImpact > 5) {
      return { success: false, error: "Probabilidad e impacto deben estar entre 1 y 5" }
    }

    const { error } = await supabase.from("residual_risks").update(residualData).eq("id", id)

    if (error) {
      console.error("Error updating residual risk:", error)
      return { success: false, error: "Error al actualizar la evaluación" }
    }

    revalidatePath("/residual")
    return { success: true }
  } catch (error) {
    console.error("Unexpected error:", error)
    return { success: false, error: "Error inesperado al actualizar la evaluación" }
  }
}

export async function deleteResidualRisk(id: string) {
  try {
    const supabase = await getSupabaseServerClient()

    const { error } = await supabase.from("residual_risks").delete().eq("id", id)

    if (error) {
      console.error("Error deleting residual risk:", error)
      return { success: false, error: "Error al eliminar la evaluación" }
    }

    revalidatePath("/residual")
    return { success: true }
  } catch (error) {
    console.error("Unexpected error:", error)
    return { success: false, error: "Error inesperado al eliminar la evaluación" }
  }
}
