import pool from "@/lib/db";

export async function GET() {
    const { rows } = await pool.query("SELECT * FROM threats ORDER BY name");
    return Response.json(rows);
}
