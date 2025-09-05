import mysql from "mysql2/promise";

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "chakra@8374",   
  database: "attendance",      // 🔹 must match schema.sql
});

export default pool;
