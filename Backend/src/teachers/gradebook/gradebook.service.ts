
import pool from "../../config/database.js";
import type { RowDataPacket } from "mysql2";

// Get all students and their assessment results for a course
export const getCourseGradebook = async (
    teacherId: number,
    courseId: number
) => {

    // 1. Verify teacher owns the course
    const [courses] = await pool.query<RowDataPacket[]>(
        `SELECT
            course_id,
            course_code,
            course_title
         FROM courses
         WHERE course_id = ?
         AND teacher_id = ?`,
        [courseId, teacherId]
    );

    if (courses.length === 0) {
        throw new Error(
            "Course not found or you do not own this course"
        );
    }

    // 2. Get enrolled students and their assessment results
    const [students] = await pool.query<RowDataPacket[]>(
        `SELECT
            u.user_id AS student_id,
            u.email AS student_email,

            -- Assignment summary
            (
                SELECT COUNT(*)
                FROM assignments a
                WHERE a.course_id = e.course_id
                AND a.status IN ('published', 'closed')
            ) AS total_assignments,

            (
                SELECT COUNT(*)
                FROM submissions s
                INNER JOIN assignments a
                    ON a.assignment_id = s.assignment_id
                WHERE a.course_id = e.course_id
                AND s.student_id = e.student_id
                AND s.status = 'graded'
            ) AS graded_assignments,

            (
                SELECT COUNT(*)
                FROM assignments a
                LEFT JOIN submissions s
                    ON s.assignment_id = a.assignment_id
                    AND s.student_id = e.student_id
                WHERE a.course_id = e.course_id
                AND a.status IN ('published', 'closed')
                AND s.submission_id IS NULL
            ) AS missing_assignments,

            (
                SELECT COUNT(*)
                FROM assignments a
                INNER JOIN submissions s
                    ON s.assignment_id = a.assignment_id
                WHERE a.course_id = e.course_id
                AND s.student_id = e.student_id
                AND s.status IN ('submitted', 'late', 'resubmission')
            ) AS pending_assignment_grading,

            (
                SELECT COALESCE(SUM(s.marks_obtained), 0)
                FROM submissions s
                INNER JOIN assignments a
                    ON a.assignment_id = s.assignment_id
                WHERE a.course_id = e.course_id
                AND s.student_id = e.student_id
                AND s.status = 'graded'
            ) AS assignment_marks,

            (
                SELECT COALESCE(SUM(a.total_marks), 0)
                FROM assignments a
                WHERE a.course_id = e.course_id
                AND a.status IN ('published', 'closed')
            ) AS assignment_total_marks,

            -- Individual assignment results
            (
                SELECT JSON_ARRAYAGG(
                    JSON_OBJECT(
                        'assignment_id', a.assignment_id,
                        'title', a.title,
                        'total_marks', a.total_marks,
                        'marks_obtained', s.marks_obtained,
                        'status', COALESCE(s.status, 'not_submitted')
                    )
                )
                FROM assignments a
                LEFT JOIN submissions s
                    ON s.assignment_id = a.assignment_id
                    AND s.student_id = e.student_id
                WHERE a.course_id = e.course_id
                AND a.status IN ('published', 'closed')
            ) AS assignment_details,

            -- Exam summary
            (
                SELECT COUNT(*)
                FROM exams ex
                WHERE ex.course_id = e.course_id
                AND ex.status IN ('published', 'closed')
            ) AS total_exams,

            (
                SELECT COUNT(DISTINCT ea.exam_id)
                FROM exam_attempts ea
                INNER JOIN exams ex
                    ON ex.exam_id = ea.exam_id
                WHERE ex.course_id = e.course_id
                AND ea.student_id = e.student_id
                AND ea.status = 'graded'
            ) AS graded_exams,

            (
                SELECT COUNT(DISTINCT ea.exam_id)
                FROM exam_attempts ea
                INNER JOIN exams ex
                    ON ex.exam_id = ea.exam_id
                WHERE ex.course_id = e.course_id
                AND ea.student_id = e.student_id
                AND ea.status IN ('submitted', 'in_progress')
                AND NOT EXISTS (
                    SELECT 1
                    FROM exam_attempts graded
                    WHERE graded.exam_id = ea.exam_id
                    AND graded.student_id = ea.student_id
                    AND graded.status = 'graded'
                )
            ) AS pending_exam_grading,

            (
                SELECT COALESCE(SUM(exam_results.best_marks), 0)
                FROM (
                    SELECT
                        ea.exam_id,
                        MAX(ea.marks_obtained) AS best_marks
                    FROM exam_attempts ea
                    INNER JOIN exams ex
                        ON ex.exam_id = ea.exam_id
                    WHERE ex.course_id = e.course_id
                    AND ea.student_id = e.student_id
                    AND ea.status = 'graded'
                    GROUP BY ea.exam_id
                ) AS exam_results
            ) AS exam_marks,

            (
                SELECT COALESCE(SUM(ex.total_marks), 0)
                FROM exams ex
                WHERE ex.course_id = e.course_id
                AND ex.status IN ('published', 'closed')
            ) AS exam_total_marks,

            -- Individual exam results
            (
                SELECT JSON_ARRAYAGG(
                    JSON_OBJECT(
                        'exam_id', ex.exam_id,
                        'title', ex.exam_title,
                        'total_marks', ex.total_marks,
                        'marks_obtained', (
                            SELECT MAX(ea.marks_obtained)
                            FROM exam_attempts ea
                            WHERE ea.exam_id = ex.exam_id
                            AND ea.student_id = e.student_id
                            AND ea.status = 'graded'
                        ),
                        'status', CASE
                            WHEN EXISTS (
                                SELECT 1
                                FROM exam_attempts ea
                                WHERE ea.exam_id = ex.exam_id
                                AND ea.student_id = e.student_id
                                AND ea.status = 'graded'
                            ) THEN 'graded'
                            WHEN EXISTS (
                                SELECT 1
                                FROM exam_attempts ea
                                WHERE ea.exam_id = ex.exam_id
                                AND ea.student_id = e.student_id
                                AND ea.status IN ('submitted', 'in_progress')
                            ) THEN 'submitted'
                            ELSE 'not_started'
                        END
                    )
                )
                FROM exams ex
                WHERE ex.course_id = e.course_id
                AND ex.status IN ('published', 'closed')
            ) AS exam_details,

            -- Existing saved final course grade
            g.grade_id,
            g.total_marks AS final_total_marks,
            g.marks_obtained AS final_marks,
            g.grade_letter,
            g.feedback

         FROM enrollments e

         INNER JOIN users u
            ON u.user_id = e.student_id

         LEFT JOIN grades g
            ON g.student_id = e.student_id
            AND g.course_id = e.course_id

         WHERE e.course_id = ?
         AND e.status IN ('active', 'completed')

         ORDER BY u.email`,
        [courseId]
    );

    // 3. Calculate percentages and letter grades
    const formattedStudents = students.map((student) => {

        const assignmentMarks = Number(student.assignment_marks);
        const assignmentTotal = Number(student.assignment_total_marks);

        const examMarks = Number(student.exam_marks);
        const examTotal = Number(student.exam_total_marks);

        const totalMarks = assignmentMarks + examMarks;
        const maximumMarks = assignmentTotal + examTotal;

        const assignmentPercentage =
            assignmentTotal > 0
                ? Number(
                    ((assignmentMarks / assignmentTotal) * 100).toFixed(2)
                )
                : 0;

        const examPercentage =
            examTotal > 0
                ? Number(
                    ((examMarks / examTotal) * 100).toFixed(2)
                )
                : 0;

        const overallPercentage =
            maximumMarks > 0
                ? Number(
                    ((totalMarks / maximumMarks) * 100).toFixed(2)
                )
                : 0;

        // Automatic letter grade
        const letterGrade =
            overallPercentage >= 90 ? "A+" :
            overallPercentage >= 80 ? "A" :
            overallPercentage >= 70 ? "B" :
            overallPercentage >= 60 ? "C" :
            overallPercentage >= 50 ? "D" : "F";

        return {
            ...student,

            // Assessment percentages
            assignment_percentage: assignmentPercentage,
            exam_percentage: examPercentage,

            // Overall assessment results
            assessment_marks: totalMarks,
            assessment_total_marks: maximumMarks,
            overall_percentage: overallPercentage,
            calculated_letter_grade: letterGrade,

            // Missing and pending assessments
            missing_assignments: Number(student.missing_assignments),
            pending_assignment_grading: Number(
                student.pending_assignment_grading
            ),
            pending_exam_grading: Number(student.pending_exam_grading),

            // Assessment completion
            assignment_completion:
                Number(student.total_assignments) > 0
                    ? Number(
                        (
                            (Number(student.graded_assignments) /
                                Number(student.total_assignments)) * 100
                        ).toFixed(2)
                    )
                    : 0,

            exam_completion:
                Number(student.total_exams) > 0
                    ? Number(
                        (
                            (Number(student.graded_exams) /
                                Number(student.total_exams)) * 100
                        ).toFixed(2)
                    )
                    : 0
        };
    });

    // 4. Return complete course gradebook
    return {
        course: courses[0],
        total_students: formattedStudents.length,
        students: formattedStudents
    };
};
