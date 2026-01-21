"use server"

import { revalidatePath } from "next/cache"
import pool from "@/lib/db"
import type { Asset } from "@/lib/types"

export async function createAsset(formData: FormData) {
    try {
        const assetData = {
            name: formData.get("name") as string,
            description: formData.get("description") as string,
            category: formData.get("category") as string,
            owner: formData.get("owner") as string,
            location: formData.get("location") as string,
            confidentiality_value: Number(formData.get("confidentiality_value")),
            integrity_value: Number(formData.get("integrity_value")),
            availability_value: Number(formData.get("availability_value")),
            status: "active",
        }

        // Validation
        if (!assetData.name || !assetData.category) {
            return { success: false, error: "Nombre y categoría son requeridos" }
        }

        if (
            assetData.confidentiality_value < 1 || assetData.confidentiality_value > 5 ||
            assetData.integrity_value < 1 || assetData.integrity_value > 5 ||
            assetData.availability_value < 1 || assetData.availability_value > 5
        ) {
            return { success: false, error: "Los valores CIA deben estar entre 1 y 5" }
        }

        const { rows } = await pool.query(
            `
      INSERT INTO assets
      (name, description, category, owner, location,
       confidentiality_value, integrity_value, availability_value, status)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING *
      `,
            [
                assetData.name,
                assetData.description,
                assetData.category,
                assetData.owner,
                assetData.location,
                assetData.confidentiality_value,
                assetData.integrity_value,
                assetData.availability_value,
                assetData.status,
            ]
        )

        revalidatePath("/assets")
        return { success: true, data: rows[0] }
    } catch (error) {
        console.error("Unexpected error:", error)
        return { success: false, error: "Error inesperado al crear el activo" }
    }
}

export async function updateAsset(id: string, formData: FormData) {
    try {
        const assetData = {
            name: formData.get("name") as string,
            description: formData.get("description") as string,
            category: formData.get("category") as string,
            owner: formData.get("owner") as string,
            location: formData.get("location") as string,
            confidentiality_value: Number(formData.get("confidentiality_value")),
            integrity_value: Number(formData.get("integrity_value")),
            availability_value: Number(formData.get("availability_value")),
            status: formData.get("status") as string,
        }

        if (!assetData.name || !assetData.category) {
            return { success: false, error: "Nombre y categoría son requeridos" }
        }

        const { rows } = await pool.query(
            `
      UPDATE assets
      SET name=$1, description=$2, category=$3, owner=$4, location=$5,
          confidentiality_value=$6, integrity_value=$7, availability_value=$8,
          status=$9, updated_at=NOW()
      WHERE id=$10
      RETURNING *
      `,
            [
                assetData.name,
                assetData.description,
                assetData.category,
                assetData.owner,
                assetData.location,
                assetData.confidentiality_value,
                assetData.integrity_value,
                assetData.availability_value,
                assetData.status,
                id,
            ]
        )

        revalidatePath("/assets")
        return { success: true, data: rows[0] as Asset }
    } catch (error) {
        console.error("Unexpected error:", error)
        return { success: false, error: "Error inesperado al actualizar el activo" }
    }
}

export async function deleteAsset(id: string) {
    try {
        await pool.query("DELETE FROM assets WHERE id=$1", [id])

        revalidatePath("/assets")
        return { success: true }
    } catch (error) {
        console.error("Unexpected error:", error)
        return { success: false, error: "Error inesperado al eliminar el activo" }
    }
}
