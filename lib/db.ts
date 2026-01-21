import { Pool } from "pg"

const pool = new Pool({
    host: "localhost",
    port: 5432,
    user: "admin",
    password: "admin123",
    database: "seguridad_db",
})

export default pool
