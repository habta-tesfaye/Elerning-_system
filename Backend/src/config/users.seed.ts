import bcrypt from "bcrypt";
import pool from "./database.js";

async function seedUsers() {
    try {
        const users = [ 
            {
                email: "student@gmail.com",
                password: "Student123",
                role: "student"
            },
            {
                email: "teacher@gmail.com",
                password: "Teacher123",
                role: "teacher"
            },
            {
                email: "admin@gmail.com",
                password: "Admin123",
                role: "admin"
            }
        ];

        for (const user of users) {
            const hashedPassword = await bcrypt.hash(user.password, 10);

            await pool.execute(
                `INSERT INTO users (email, password, role, status)
                 VALUES (?, ?, ?, 'active')
                 ON DUPLICATE KEY UPDATE
                    password = VALUES(password),
                    role = VALUES(role),
                    status = 'active'`,
                [user.email, hashedPassword, user.role]
            );

            console.log(`${user.role} account created successfully`);
        }

        console.log("All test accounts created successfully!");

    } catch (error) {
        console.error("Seed error:", error);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

seedUsers();