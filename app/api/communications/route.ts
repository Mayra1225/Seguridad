import { NextResponse } from "next/server"
import pool from "@/lib/db"

export async function GET() {
    try {
        const { rows } = await pool.query(`
      SELECT
        rc.*,
        r.name AS risk_name
      FROM risk_communications rc
      JOIN risks r ON rc.risk_id = r.id
      ORDER BY rc.communication_date DESC
    `)

        return NextResponse.json(rows)
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: "Error fetching communications" }, { status: 500 })
    }
}
