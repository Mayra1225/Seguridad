import pool from "@/lib/db"

export async function POST(req: Request) {
    const body = await req.json()

    const { name, category, confidentiality_value, integrity_value, availability_value } = body

    const result = await pool.query(
        `INSERT INTO assets (name, category, confidentiality_value, integrity_value, availability_value)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *`,
        [name, category, confidentiality_value, integrity_value, availability_value]
    )

    return Response.json(result.rows[0])
}
