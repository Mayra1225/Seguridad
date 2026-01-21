import { NextResponse } from "next/server"
import pool from "@/lib/db"

export async function GET() {
    try {
        const { rows } = await pool.query(
            "SELECT id, risk_name FROM risks ORDER BY risk_name"
        )

        return NextResponse.json(rows)
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: "Error fetching risks" }, { status: 500 })
    }
}
