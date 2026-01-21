"use server"

import pool from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function createTreatmentPlan(formData: FormData) {
    const client = await pool.connect()

    try {
        await client.query("BEGIN")

        const risk_id = Number(formData.get("risk_id"))
        const strategy = formData.get("strategy") as string
        const justification = formData.get("justification") as string
        const responsible = formData.get("responsible") as string
        const deadline = formData.get("deadline") as string
        const cost_estimate = formData.get("cost_estimate")
            ? Number(formData.get("cost_estimate"))
            : null

        if (!risk_id || !strategy) {
            return { success: false, error: "Riesgo y estrategia son requeridos" }
        }

        const treatmentResult = await client.query(
            `
      INSERT INTO treatment_plans
      (risk_id, strategy, justification, responsible, deadline, cost_estimate, status)
      VALUES ($1,$2,$3,$4,$5,$6,'planned')
      RETURNING *
      `,
            [risk_id, strategy, justification, responsible, deadline, cost_estimate],
        )

        const treatment = treatmentResult.rows[0]

        const controlsCount = Number(formData.get("controls_count")) || 0

        if (strategy === "mitigate" && controlsCount > 0) {
            for (let i = 0; i < controlsCount; i++) {
                const controlId = formData.get(`control_${i}_id`)
                const controlName = formData.get(`control_${i}_name`)
                const controlDescription = formData.get(`control_${i}_description`)

                if (controlId && controlName) {
                    await client.query(
                        `
            INSERT INTO proposed_controls
            (treatment_plan_id, control_id, name, description, control_type, implementation_status, effectiveness_expected)
            VALUES ($1,$2,$3,$4,'Preventive','proposed',4)
            `,
                        [treatment.id, controlId, controlName, controlDescription],
                    )
                }
            }
        }

        await client.query("COMMIT")
        revalidatePath("/treatment")
        return { success: true, data: treatment }
    } catch (error) {
        await client.query("ROLLBACK")
        console.error("Error creating treatment plan:", error)
        return { success: false, error: "Error al crear el plan de tratamiento" }
    } finally {
        client.release()
    }
}

export async function updateTreatmentPlan(id: string, formData: FormData) {
    try {
        await pool.query(
            `
      UPDATE treatment_plans
      SET strategy=$1,
          justification=$2,
          responsible=$3,
          deadline=$4,
          cost_estimate=$5,
          status=$6,
          updated_at=NOW()
      WHERE id=$7
      `,
            [
                formData.get("strategy"),
                formData.get("justification"),
                formData.get("responsible"),
                formData.get("deadline"),
                formData.get("cost_estimate")
                    ? Number(formData.get("cost_estimate"))
                    : null,
                formData.get("status"),
                id,
            ],
        )

        revalidatePath("/treatment")
        return { success: true }
    } catch (error) {
        console.error("Error updating treatment plan:", error)
        return { success: false, error: "Error al actualizar el plan" }
    }
}

export async function deleteTreatmentPlan(id: string) {
    try {
        await pool.query(`DELETE FROM treatment_plans WHERE id=$1`, [id])

        revalidatePath("/treatment")
        return { success: true }
    } catch (error) {
        console.error("Error deleting treatment plan:", error)
        return { success: false, error: "Error al eliminar el plan" }
    }
}
