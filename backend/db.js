
const { Pool, types } = require("pg");

require("dotenv").config();

// Keep PostgreSQL DATE values as YYYY-MM-DD strings
types.setTypeParser(1082, value => value);

// Required environment variables
const requiredEnv = [
    "DB_USER",
    "DB_HOST",
    "DB_NAME",
    "DB_PASSWORD",
    "DB_PORT"
];

for (const key of requiredEnv) {
    if (!process.env[key]) {
        throw new Error(`${key} is missing from environment variables.`);
    }
}

// PostgreSQL connection pool
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT),

    // Neon PostgreSQL SSL connection
    ssl: {
        rejectUnauthorized: true
    },

    // Connection pool settings
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000
});

// Check PostgreSQL connection
pool.connect()
    .then(client => {
        console.log("Neon PostgreSQL connected successfully!");
        client.release();
    })
    .catch(error => {
        console.error(
            "PostgreSQL connection error:",
            error.message
        );
    });

// Handle unexpected pool errors
pool.on("error", error => {
    console.error("Unexpected PostgreSQL pool error:", error.message);
});

module.exports = pool;
