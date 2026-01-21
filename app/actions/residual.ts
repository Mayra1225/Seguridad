"use server"

import { revalidatePath } from "next/cache"
import pool from "@/lib/db"

export async function createResidualRisk(formData: FormData) {
    try {
        const residualProbability = Number(formData.get("residual_probability"))
        const residualImpact = Number(formData.get("residual_impact"))

        const residualData = {
            risk_id: formData.get("risk_id") as string,
            treatment_plan_id: formData.get("treatment_plan_id") as string,
            residual_probability: residualProbability,
            residual_impact: residualImpact,
            acceptable: formData.get("acceptable") === "true",
            notes: formData.get("notes") as string,
        }

        if (!residualData.risk_id || !residualData.treatment_plan_id) {
            return { success: false, error: "Riesgo y tratamiento son requeridos" }
        }

        if (residualProbability < 1 || residualProbability > 5 || residualImpact < 1 || residualImpact > 5) {
            return { success: false, error: "Probabilidad e impacto deben estar entre 1 y 5" }
        }

        const { rows } = await pool.query(
            `
      INSERT INTO residual_risks
      (risk_id, treatment_plan_id, residual_probability, residual_impact, acceptable, notes)
      VALUES ($1,$2,$3,$4,$5,$6)
      RETURNING *
      `,
            [
                residualData.risk_id,
                residualData.treatment_plan_id,
                residualData.residual_probability,
                residualData.residual_impact,
                residualData.acceptable,
                residualData.notes,
            ]
        )

        revalidatePath("/residual")
        return { success: true, data: rows[0] }
    } catch (error) {
        console.error("Unexpected error:", error)
        return { success: false, error: "Error inesperado al evaluar el riesgo residual" }
    }
}

export async function updateResidualRisk(id: string, formData: FormData) {
    try {
        const residualProbability = Number(formData.get("residual_probability"))
        const residualImpact = Number(formData.get("residual_impact"))

        if (residualProbability < 1 || residualProbability > 5 || residualImpact < 1 || residualImpact > 5) {
            return { success: false, error: "Probabilidad e impacto deben estar entre 1 y 5" }
        }

        await pool.query(
            `
      UPDATE residual_risks
      SET residual_probability=$1,
          residual_impact=$2,
          acceptable=$3,
          notes=$4,
          updated_at=NOW()
      WHERE id=$5
      `,
            [
                residualProbability,
                residualImpact,
                formData.get("acceptable") === "true",
                formData.get("notes"),
                id,
            ]
        )

        revalidatePath("/residual")
        return { success: true }
    } catch (error) {
        console.error("Unexpected error:", error)
        return { success: false, error: "Error inesperado al actualizar la evaluación" }
    }
}

export async function deleteResidualRisk(id: string) {
    try {
        await pool.query("DELETE FROM residual_risks WHERE id=$1", [id])

        revalidatePath("/residual")
        return { success: true }
    } catch (error) {
        console.error("Unexpected error:", error)
        return { success: false, error: "Error inesperado al eliminar la evaluación" }
    }
}
