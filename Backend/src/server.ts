
import express from "express";
import app from "./app.js";
import pool from "./config/database.js";
import path from "node:path";

const port = 5000;

async function startServer() {
    try {
        const connection = await pool.getConnection();

        console.log("MySQL connected successfully!");

        connection.release();

        // Serve uploaded PDF and image files
        app.use(
            "/uploads",
            express.static(path.resolve(process.cwd(), "uploads"))
        );

        // Start the Express server
        app.listen(port, () => {
            console.log(`Server is running at http://localhost:${port}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error);
    }
}

startServer();
