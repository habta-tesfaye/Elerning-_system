import app from "./app.js";
import pool from "./config/database.js";

const port = 5000;

async function startServer() {
  try {
    const connection = await pool.getConnection();

    console.log("MySQL connected successfully!");

    connection.release();

    app.listen(port, () => {
      console.log(`Server is running at http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error);
  }
}

startServer();