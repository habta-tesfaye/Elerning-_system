
import pool from "../../config/database.js";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import { randomUUID } from "node:crypto";

// Get all certificates belonging to the logged-in student.
export const getStudentCertificates = async (
    studentId: number
) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            CONCAT_WS(
                ' ',
                sp.first_name,
                sp.middle_name,
                sp.last_name
            ) AS student_name,
            u.email AS student_email,

            cert.certificate_id,
            cert.student_id,
            cert.course_id,
            cert.certificate_code,
            cert.issue_date,
            cert.certificate_url,
            cert.status,
            cert.created_at,

            c.course_code,
            c.course_title,
            c.credit_hours,

            g.total_marks,
            g.marks_obtained,

            CASE
                WHEN g.total_marks > 0
                THEN ROUND(
                    (g.marks_obtained / g.total_marks) * 100,
                    2
                )
                ELSE NULL
            END AS achievement_percentage

        FROM certificates cert

        INNER JOIN courses c
            ON cert.course_id = c.course_id

        LEFT JOIN student_profiles sp
            ON sp.user_id = cert.student_id

        LEFT JOIN users u
            ON u.user_id = cert.student_id

        LEFT JOIN grades g
            ON g.student_id = cert.student_id
            AND g.course_id = cert.course_id

        WHERE cert.student_id = ?

        ORDER BY cert.issue_date DESC`,
        [studentId]
    );

    return rows;
};

// Get one certificate by ID.
export const getStudentCertificateById = async (
    studentId: number,
    certificateId: number
) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            CONCAT_WS(
                ' ',
                sp.first_name,
                sp.middle_name,
                sp.last_name
            ) AS student_name,
            u.email AS student_email,

            cert.certificate_id,
            cert.student_id,
            cert.course_id,
            cert.certificate_code,
            cert.issue_date,
            cert.certificate_url,
            cert.status,
            cert.created_at,

            c.course_code,
            c.course_title,
            c.credit_hours,

            g.total_marks,
            g.marks_obtained,

            CASE
                WHEN g.total_marks > 0
                THEN ROUND(
                    (g.marks_obtained / g.total_marks) * 100,
                    2
                )
                ELSE NULL
            END AS achievement_percentage

        FROM certificates cert

        INNER JOIN courses c
            ON cert.course_id = c.course_id

        LEFT JOIN student_profiles sp
            ON sp.user_id = cert.student_id

        LEFT JOIN users u
            ON u.user_id = cert.student_id

        LEFT JOIN grades g
            ON g.student_id = cert.student_id
            AND g.course_id = cert.course_id

        WHERE cert.student_id = ?
            AND cert.certificate_id = ?

        LIMIT 1`,
        [studentId, certificateId]
    );

    const certificate = rows[0];

    if (!certificate) {
        throw new Error("Certificate not found");
    }

    return certificate;
};

// Get certificates by course.
export const getStudentCertificatesByCourse = async (
    studentId: number,
    courseId: number
) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
            CONCAT_WS(
                ' ',
                sp.first_name,
                sp.middle_name,
                sp.last_name
            ) AS student_name,
            u.email AS student_email,

            cert.certificate_id,
            cert.student_id,
            cert.course_id,
            cert.certificate_code,
            cert.issue_date,
            cert.certificate_url,
            cert.status,
            cert.created_at,

            c.course_code,
            c.course_title,
            c.credit_hours,

            g.total_marks,
            g.marks_obtained,

            CASE
                WHEN g.total_marks > 0
                THEN ROUND(
                    (g.marks_obtained / g.total_marks) * 100,
                    2
                )
                ELSE NULL
            END AS achievement_percentage

        FROM certificates cert

        INNER JOIN courses c
            ON cert.course_id = c.course_id

        LEFT JOIN student_profiles sp
            ON sp.user_id = cert.student_id

        LEFT JOIN users u
            ON u.user_id = cert.student_id

        LEFT JOIN grades g
            ON g.student_id = cert.student_id
            AND g.course_id = cert.course_id

        WHERE cert.student_id = ?
            AND cert.course_id = ?

        ORDER BY cert.issue_date DESC`,
        [studentId, courseId]
    );

    return rows;
};

// Automatically issue a certificate when the student qualifies.
export const issueCertificateIfEligible = async (
    studentId: number,
    courseId: number
) => {
    // Read certificate settings.
    const [settings] = await pool.query<RowDataPacket[]>(
        `SELECT setting_key, setting_value
         FROM system_settings
         WHERE setting_key IN (
            'certificate_enabled',
            'automatic_certificate',
            'minimum_completion_percentage',
            'certificate_prefix'
         )`
    );

    const settingMap = Object.fromEntries(
        settings.map((item) => [
            item.setting_key,
            item.setting_value
        ])
    );

    const enabled = String(
        settingMap.certificate_enabled ?? "true"
    ) === "true";

    const automatic = String(
        settingMap.automatic_certificate ?? "true"
    ) === "true";

    const minimumPercentage = Number(
        settingMap.minimum_completion_percentage ?? 80
    );

    const prefix = String(
        settingMap.certificate_prefix ?? "CERT"
    ).trim();

    if (!enabled || !automatic) {
        return null;
    }

    if (
        !Number.isFinite(minimumPercentage) ||
        minimumPercentage < 1 ||
        minimumPercentage > 100 ||
        !prefix
    ) {
        throw new Error("Certificate settings are invalid.");
    }

    // Calculate course completion.
    const [progressRows] = await pool.query<RowDataPacket[]>(
        `SELECT
            COUNT(l.lesson_id) AS totalLessons,
            COUNT(lp.lesson_id) AS completedLessons

         FROM lessons l

         INNER JOIN enrollments e
            ON e.course_id = l.course_id

         LEFT JOIN lesson_progress lp
            ON lp.lesson_id = l.lesson_id
            AND lp.student_id = e.student_id

         WHERE e.student_id = ?
            AND e.course_id = ?
            AND e.status IN ('active', 'completed')`,
        [studentId, courseId]
    );

    const totalLessons = Number(
        progressRows[0]?.totalLessons ?? 0
    );

    const completedLessons = Number(
        progressRows[0]?.completedLessons ?? 0
    );

    const percentage = totalLessons > 0
        ? (completedLessons / totalLessons) * 100
        : 0;

    if (
        totalLessons === 0 ||
        percentage < minimumPercentage
    ) {
        return null;
    }

    // Generate a unique certificate code.
    const certificateCode =
        `${prefix}-${new Date().getFullYear()}-${randomUUID()
            .slice(0, 8).toUpperCase()}`;

    // Issue the certificate.
    await pool.query<ResultSetHeader>(
        `INSERT INTO certificates (
            student_id,
            course_id,
            certificate_code,
            issue_date,
            status
        )
        VALUES (?, ?, ?, CURDATE(), 'issued')

        ON DUPLICATE KEY UPDATE
            certificate_id = certificate_id`,
        [studentId, courseId, certificateCode]
    );

    // Return the student's certificate with achievement percentage.
    const [certificateRows] = await pool.query<RowDataPacket[]>(
        `SELECT
            cert.*,

            CONCAT_WS(
                ' ',
                sp.first_name,
                sp.middle_name,
                sp.last_name
            ) AS student_name,

            u.email AS student_email,

            c.course_code,
            c.course_title,
            c.credit_hours,

            g.total_marks,
            g.marks_obtained,

            CASE
                WHEN g.total_marks > 0
                THEN ROUND(
                    (g.marks_obtained / g.total_marks) * 100,
                    2
                )
                ELSE NULL
            END AS achievement_percentage

         FROM certificates cert

         INNER JOIN courses c
            ON cert.course_id = c.course_id

         LEFT JOIN student_profiles sp
            ON sp.user_id = cert.student_id

         LEFT JOIN users u
            ON u.user_id = cert.student_id

         LEFT JOIN grades g
            ON g.student_id = cert.student_id
            AND g.course_id = cert.course_id

         WHERE cert.student_id = ?
            AND cert.course_id = ?

         LIMIT 1`,
        [studentId, courseId]
    );

    return certificateRows[0] ?? null;
};
