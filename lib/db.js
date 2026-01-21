import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({
    host: "localhost",
    port: 5432,
    user: "admin",
    password: "admin",
    database: "seguridad_db",
});

export async function query(text, params) {
    const res = await pool.query(text, params);
    return res;
}

export default pool;
