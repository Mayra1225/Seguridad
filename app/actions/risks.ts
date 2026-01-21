"use server"

import { revalidatePath } from "next/cache"
import pool from "@/lib/db"

export async function createRisk(formData: FormData) {
    try {
        const probability = Number(formData.get("probability"))
        const impact = Number(formData.get("impact"))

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

        if (!riskData.name || !riskData.asset_id || !riskData.threat_id || !riskData.vulnerability_id) {
            return { success: false, error: "Todos los campos obligatorios deben ser completados" }
        }

        if (probability < 1 || probability > 5 || impact < 1 || impact > 5) {
            return { success: false, error: "Probabilidad e impacto deben estar entre 1 y 5" }
        }

        const { rows } = await pool.query(
            `
      INSERT INTO risks
      (name, description, asset_id, threat_id, vulnerability_id, probability, impact, status)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING *
      `,
            [
                riskData.name,
                riskData.description,
                riskData.asset_id,
                riskData.threat_id,
                riskData.vulnerability_id,
                riskData.probability,
                riskData.impact,
                riskData.status,
            ]
        )

        const risk = rows[0]

        // Associate existing controls
        const controls = formData.getAll("controls")
        if (controls.length > 0) {
            for (const controlId of controls) {
                await pool.query(
                    `
          INSERT INTO risk_controls (risk_id, control_id)
          VALUES ($1,$2)
          ON CONFLICT DO NOTHING
          `,
                    [risk.id, controlId]
                )
            }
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
        const probability = Number(formData.get("probability"))
        const impact = Number(formData.get("impact"))

        if (probability < 1 || probability > 5 || impact < 1 || impact > 5) {
            return { success: false, error: "Probabilidad e impacto deben estar entre 1 y 5" }
        }

        await pool.query(
            `
      UPDATE risks
      SET name=$1,
          description=$2,
          asset_id=$3,
          threat_id=$4,
          vulnerability_id=$5,
          probability=$6,
          impact=$7,
          status=$8,
          updated_at=NOW()
      WHERE id=$9
      `,
            [
                formData.get("name"),
                formData.get("description"),
                formData.get("asset_id"),
                formData.get("threat_id"),
                formData.get("vulnerability_id"),
                probability,
                impact,
                formData.get("status"),
                id,
            ]
        )

        revalidatePath("/risks")
        return { success: true }
    } catch (error) {
        console.error("Unexpected error:", error)
        return { success: false, error: "Error inesperado al actualizar el riesgo" }
    }
}

export async function deleteRisk(id: string) {
    try {
        await pool.query("DELETE FROM risks WHERE id=$1", [id])

        revalidatePath("/risks")
        return { success: true }
    } catch (error) {
        console.error("Unexpected error:", error)
        return { success: false, error: "Error inesperado al eliminar el riesgo" }
    }
}
