
const express = require("express");
const cors = require("cors");
const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);

require("dotenv").config();

if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET environment variable is missing.");
}

const pool = require("./db");

const authRoutes = require("./routes/authRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const categoryBudgetRoutes = require("./routes/categoryBudgetRoutes");
const goalRoutes = require("./routes/goalRoutes");
const profileRoutes = require("./routes/profileRoutes");
const requireAuth = require("./middleware/authMiddleware");

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === "production";

// Render runs behind a reverse proxy.
if (isProduction) {
    app.set("trust proxy", 1);
}

// 1. CORS configuration
const allowedOrigins = [
    "http://127.0.0.1:5501",
    "http://localhost:5501",
    "https://campus-spend-frontend.vercel.app"
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error("Not allowed by CORS"));
    },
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
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// 4. Authentication and application routes
app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/budgets", categoryBudgetRoutes);
app.use("/api/goals", goalRoutes);
app.use("/api/profile", profileRoutes);

// 5. Protected route
app.get("/api/protected", requireAuth, (req, res) => {
    res.json({
        message: "You are logged in!",
        user: req.user
    });
});

// 6. Home route
app.get("/", (req, res) => {
    res.send("CampusSpend Backend is running!");
});

// 7. Test PostgreSQL connection
app.get("/test-db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.json({
            message: "PostgreSQL connected successfully!",
            time: result.rows[0].now
        });

    } catch (error) {
        console.error("Database error:", error.message);

        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

// 8. Check database tables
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
        console.error("Table check error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve tables"
        });
    }
});

// 9. Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`CampusSpend server running on port ${PORT}`);
});
