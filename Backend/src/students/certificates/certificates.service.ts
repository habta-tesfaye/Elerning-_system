
import pool from "../../config/database.js";
import type { RowDataPacket } from "mysql2";

// Get all certificates belonging to the logged-in student
export const getStudentCertificates = async (
    studentId: number
) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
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
            c.credit_hours
        FROM certificates cert
        INNER JOIN courses c
            ON cert.course_id = c.course_id
        WHERE cert.student_id = ?
        ORDER BY cert.issue_date DESC`,
        [studentId]
    );

    return rows;
};

// Get one certificate by ID
export const getStudentCertificateById = async (
    studentId: number,
    certificateId: number
) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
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
            c.credit_hours
        FROM certificates cert
        INNER JOIN courses c
            ON cert.course_id = c.course_id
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

// Get certificates by course
export const getStudentCertificatesByCourse = async (
    studentId: number,
    courseId: number
) => {
    const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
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
            c.credit_hours
        FROM certificates cert
        INNER JOIN courses c
            ON cert.course_id = c.course_id
        WHERE cert.student_id = ?
          AND cert.course_id = ?
        ORDER BY cert.issue_date DESC`,
        [studentId, courseId]
    );

    return rows;
};
