"use server"

import { revalidatePath } from "next/cache"
import { getSupabaseServerClient } from "@/lib/supabase/server"
import type { Asset } from "@/lib/types"

export async function createAsset(formData: FormData) {
  try {
    const supabase = await getSupabaseServerClient()

    const assetData = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      category: formData.get("category") as string,
      owner: formData.get("owner") as string,
      location: formData.get("location") as string,
      confidentiality_value: Number.parseInt(formData.get("confidentiality_value") as string),
      integrity_value: Number.parseInt(formData.get("integrity_value") as string),
      availability_value: Number.parseInt(formData.get("availability_value") as string),
      status: "active",
    }

    // Validation
    if (!assetData.name || !assetData.category) {
      return { success: false, error: "Nombre y categoría son requeridos" }
    }

    if (
      assetData.confidentiality_value < 1 ||
      assetData.confidentiality_value > 5 ||
      assetData.integrity_value < 1 ||
      assetData.integrity_value > 5 ||
      assetData.availability_value < 1 ||
      assetData.availability_value > 5
    ) {
      return { success: false, error: "Los valores CIA deben estar entre 1 y 5" }
    }

    const { data, error } = await supabase.from("assets").insert(assetData).select().single()

    if (error) {
      console.error("Error creating asset:", error)
      return { success: false, error: "Error al crear el activo" }
    }

    revalidatePath("/assets")
    return { success: true, data }
  } catch (error) {
    console.error("Unexpected error:", error)
    return { success: false, error: "Error inesperado al crear el activo" }
  }
}

export async function updateAsset(id: string, formData: FormData) {
  try {
    const supabase = await getSupabaseServerClient()

    const assetData = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      category: formData.get("category") as string,
      owner: formData.get("owner") as string,
      location: formData.get("location") as string,
      confidentiality_value: Number.parseInt(formData.get("confidentiality_value") as string),
      integrity_value: Number.parseInt(formData.get("integrity_value") as string),
      availability_value: Number.parseInt(formData.get("availability_value") as string),
      status: formData.get("status") as string,
      updated_at: new Date().toISOString(),
    }

    // Validation
    if (!assetData.name || !assetData.category) {
      return { success: false, error: "Nombre y categoría son requeridos" }
    }

    if (
      assetData.confidentiality_value < 1 ||
      assetData.confidentiality_value > 5 ||
      assetData.integrity_value < 1 ||
      assetData.integrity_value > 5 ||
      assetData.availability_value < 1 ||
      assetData.availability_value > 5
    ) {
      return { success: false, error: "Los valores CIA deben estar entre 1 y 5" }
    }

    const { data, error } = await supabase.from("assets").update(assetData).eq("id", id).select().single()

    if (error) {
      console.error("Error updating asset:", error)
      return { success: false, error: "Error al actualizar el activo" }
    }

    revalidatePath("/assets")
    return { success: true, data: data as Asset }
  } catch (error) {
    console.error("Unexpected error:", error)
    return { success: false, error: "Error inesperado al actualizar el activo" }
  }
}

export async function deleteAsset(id: string) {
  try {
    const supabase = await getSupabaseServerClient()

    const { error } = await supabase.from("assets").delete().eq("id", id)

    if (error) {
      console.error("Error deleting asset:", error)
      return { success: false, error: "Error al eliminar el activo" }
    }

    revalidatePath("/assets")
    return { success: true }
  } catch (error) {
    console.error("Unexpected error:", error)
    return { success: false, error: "Error inesperado al eliminar el activo" }
  }
}
