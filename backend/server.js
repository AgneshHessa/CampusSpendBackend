
const express = require("express");
const cors = require("cors");
const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);

require("dotenv").config();
if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET is missing from the .env file.");
}

const pool = require("./db");
const authRoutes = require("./routes/authRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const categoryBudgetRoutes = require("./routes/categoryBudgetRoutes");
const goalRoutes = require("./routes/goalRoutes");
const profileRoutes = require("./routes/profileRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// 1. CORS configuration
app.use(cors({
    origin: "http://127.0.0.1:5501",
    credentials: true
}));

// 2. Request body middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3. PostgreSQL-backed session configuration
app.use(session({
    name: "campusspend.sid",

    store: new PgSession({
        pool: pool,
        createTableIfMissing: true
    }),

    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// 4. Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/budgets", categoryBudgetRoutes);
app.use("/api/goals", goalRoutes);
app.use("/api/profile", profileRoutes);
const requireAuth = require("./middleware/authMiddleware");


app.get("/api/protected", requireAuth, (req, res) => {
    res.json({
        message: "You are logged in!",
        user: req.user
    });
});
// 5. Home route
app.get("/", (req, res) => {
    res.send("CampusSpend Backend is running!");
});

// 6. Test PostgreSQL connection
app.get("/test-db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.json({
            message: "PostgreSQL connected successfully!",
            time: result.rows[0].now
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

// 7. Check database tables
app.get("/check-tables", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
            AND table_type = 'BASE TABLE'
            ORDER BY table_name;
        `);

        const database = await pool.query(
            "SELECT current_database()"
        );

        res.json({
            database: database.rows[0].current_database,
            message: "Database tables retrieved successfully",
            tables: result.rows.map(row => row.table_name)
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Unable to retrieve tables",
            error: error.message
        });
    }
});

// 8. Start server
app.listen(PORT, () => {
    console.log(`CampusSpend server running on port ${PORT}`);
});
