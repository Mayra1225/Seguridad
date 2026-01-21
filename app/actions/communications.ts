"use server"

import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"

export async function createCommunication(formData: FormData) {
    const communication = {
        risk_id: Number(formData.get("risk_id")),
        recipient: formData.get("recipient") as string,
        channel: formData.get("channel") as string,
        communication_date: formData.get("communication_date") as string,
        message: formData.get("message") as string,
        response: formData.get("response") as string | null,
        status: formData.get("status") as string,
    }

    await db.query(
        `INSERT INTO risk_communications
     (risk_id, recipient, channel, communication_date, message, response, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [
            communication.risk_id,
            communication.recipient,
            communication.channel,
            communication.communication_date,
            communication.message,
            communication.response,
            communication.status,
        ],
    )

    revalidatePath("/communications")
    return { success: true }
}

export async function updateCommunication(id: number, formData: FormData) {
    const communication = {
        risk_id: Number(formData.get("risk_id")),
        recipient: formData.get("recipient") as string,
        channel: formData.get("channel") as string,
        communication_date: formData.get("communication_date") as string,
        message: formData.get("message") as string,
        response: formData.get("response") as string | null,
        status: formData.get("status") as string,
    }

    await db.query(
        `UPDATE risk_communications
     SET risk_id=$1, recipient=$2, channel=$3, communication_date=$4,
         message=$5, response=$6, status=$7
     WHERE id=$8`,
        [
            communication.risk_id,
            communication.recipient,
            communication.channel,
            communication.communication_date,
            communication.message,
            communication.response,
            communication.status,
            id,
        ],
    )

    revalidatePath("/communications")
    return { success: true }
}
