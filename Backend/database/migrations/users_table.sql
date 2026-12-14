
-- =====================================================
-- E-LEARNING MANAGEMENT SYSTEM
-- Complete MySQL Database
-- =====================================================

CREATE DATABASE IF NOT EXISTS elearning_db;

USE elearning_db;


-- =====================================================
-- 1. USERS TABLE
-- Admin, Teacher and Student login and registration
-- =====================================================

CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,

    role ENUM('student', 'teacher', 'admin') NOT NULL,

    status ENUM('active', 'inactive', 'suspended')
        DEFAULT 'active',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);


-- =====================================================
-- 2. STUDENT PROFILES
-- Folder: students/
-- =====================================================

CREATE TABLE IF NOT EXISTS student_profiles (
    profile_id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL UNIQUE,

    first_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    last_name VARCHAR(100) NOT NULL,

    phone VARCHAR(20),
    gender ENUM('male', 'female', 'other'),
    date_of_birth DATE,
    address VARCHAR(255),
    profile_image VARCHAR(255),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
);


-- =====================================================
-- 3. TEACHER PROFILES
-- Folder: teachers/
-- =====================================================

CREATE TABLE IF NOT EXISTS teacher_profiles (
    profile_id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL UNIQUE,

    first_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    last_name VARCHAR(100) NOT NULL,

    phone VARCHAR(20),
    gender ENUM('male', 'female', 'other'),

    qualification VARCHAR(150),
    specialization VARCHAR(150),
    bio TEXT,
    profile_image VARCHAR(255),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
);


-- =====================================================
-- 4. SYSTEM SETTINGS
-- Folder: admin/settings/
-- =====================================================

CREATE TABLE IF NOT EXISTS system_settings (
    setting_id INT AUTO_INCREMENT PRIMARY KEY,

    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT,
    description VARCHAR(255),

    updated_by INT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (updated_by)
        REFERENCES users(user_id)
        ON DELETE SET NULL
);


-- =====================================================
-- 5. COURSES
-- Folder: teachers/courses/
-- =====================================================
USE elearning_db;
ALTER TABLE courses
ADD COLUMN duration_weeks INT NOT NULL DEFAULT 12;
ALTER TABLE courses
ADD COLUMN approval_status
ENUM('not_required', 'pending', 'approved', 'rejected')
NOT NULL DEFAULT 'not_required',

ADD COLUMN approval_feedback TEXT NULL,

ADD COLUMN approved_by INT NULL,

ADD COLUMN approved_at DATETIME NULL,

ADD CONSTRAINT fk_courses_approved_by
FOREIGN KEY (approved_by)
REFERENCES users(user_id)
ON DELETE SET NULL;
CREATE TABLE IF NOT EXISTS courses (
    course_id INT AUTO_INCREMENT PRIMARY KEY,

    teacher_id INT NOT NULL,

    course_code VARCHAR(50) NOT NULL UNIQUE,
    course_title VARCHAR(200) NOT NULL,

    description TEXT,
    category VARCHAR(100),

    credit_hours INT DEFAULT 0,

    course_image VARCHAR(255),

    status ENUM('draft', 'published', 'archived')
        DEFAULT 'draft',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (teacher_id)
        REFERENCES users(user_id)
        ON DELETE RESTRICT
);


-- =====================================================
-- 6. ENROLLMENTS
-- Folder: students/courses/
-- =====================================================

CREATE TABLE IF NOT EXISTS enrollments (
    enrollment_id INT AUTO_INCREMENT PRIMARY KEY,

    student_id INT NOT NULL,
    course_id INT NOT NULL,

    enrollment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    status ENUM('active', 'completed', 'cancelled')
        DEFAULT 'active',

    UNIQUE KEY unique_student_course
        (student_id, course_id),

    FOREIGN KEY (student_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE,

    FOREIGN KEY (course_id)
        REFERENCES courses(course_id)
        ON DELETE CASCADE
);


-- =====================================================
-- 7. LESSONS
-- Folder: students/lessons/
-- =====================================================

CREATE TABLE IF NOT EXISTS lessons (
    lesson_id INT AUTO_INCREMENT PRIMARY KEY,

    course_id INT NOT NULL,

    lesson_title VARCHAR(200) NOT NULL,
    lesson_description TEXT,

    content TEXT,
    video_url VARCHAR(500),
    file_url VARCHAR(500),

    lesson_order INT DEFAULT 1,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (course_id)
        REFERENCES courses(course_id)
        ON DELETE CASCADE
);


-- =====================================================
-- 8. ASSIGNMENTS
-- Folder: teachers/assignments/
-- =====================================================

CREATE TABLE IF NOT EXISTS assignments (
    assignment_id INT AUTO_INCREMENT PRIMARY KEY,

    course_id INT NOT NULL,
    teacher_id INT NOT NULL,

    title VARCHAR(200) NOT NULL,
    description TEXT,
    instructions TEXT,

    attachment_url VARCHAR(500),

    total_marks DECIMAL(6,2) NOT NULL DEFAULT 100,

    due_date DATETIME,

    status ENUM('draft', 'published', 'closed')
        DEFAULT 'draft',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (course_id)
        REFERENCES courses(course_id)
        ON DELETE CASCADE,

    FOREIGN KEY (teacher_id)
        REFERENCES users(user_id)
        ON DELETE RESTRICT
);


-- =====================================================
-- 9. SUBMISSIONS
-- Folder: students/assignments/
-- =====================================================

CREATE TABLE IF NOT EXISTS submissions (
    submission_id INT AUTO_INCREMENT PRIMARY KEY,

    assignment_id INT NOT NULL,
    student_id INT NOT NULL,

    answer_text TEXT,
    file_url VARCHAR(500),

    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    marks_obtained DECIMAL(6,2),
    teacher_feedback TEXT,

    status ENUM('submitted', 'late', 'graded', 'resubmission')
        DEFAULT 'submitted',

    UNIQUE KEY unique_assignment_submission
        (assignment_id, student_id),

    FOREIGN KEY (assignment_id)
        REFERENCES assignments(assignment_id)
        ON DELETE CASCADE,

    FOREIGN KEY (student_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
);


-- =====================================================
-- 10. EXAMS
-- Folder: teachers/exame/
-- =====================================================

CREATE TABLE IF NOT EXISTS exams (
    exam_id INT AUTO_INCREMENT PRIMARY KEY,

    course_id INT NOT NULL,
    teacher_id INT NOT NULL,

    exam_title VARCHAR(200) NOT NULL,
    description TEXT,

    total_marks DECIMAL(6,2) NOT NULL DEFAULT 100,
    duration_minutes INT NOT NULL,

    start_time DATETIME,
    end_time DATETIME,

    status ENUM('draft', 'published', 'closed')
        DEFAULT 'draft',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (course_id)
        REFERENCES courses(course_id)
        ON DELETE CASCADE,

    FOREIGN KEY (teacher_id)
        REFERENCES users(user_id)
        ON DELETE RESTRICT
);


-- =====================================================
-- 11. QUESTIONS
-- Folder: teachers/exame/
-- =====================================================

CREATE TABLE IF NOT EXISTS questions (
    question_id INT AUTO_INCREMENT PRIMARY KEY,

    exam_id INT NOT NULL,

    question_text TEXT NOT NULL,

    question_type ENUM(
        'multiple_choice',
        'true_false',
        'short_answer'
    ) NOT NULL,

    options JSON,

    correct_answer TEXT,

    marks DECIMAL(6,2) NOT NULL DEFAULT 1,

    question_order INT DEFAULT 1,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (exam_id)
        REFERENCES exams(exam_id)
        ON DELETE CASCADE
);


-- =====================================================
-- 12. EXAM ATTEMPTS
-- Folder: students/exams/
-- =====================================================

CREATE TABLE IF NOT EXISTS exam_attempts (
    attempt_id INT AUTO_INCREMENT PRIMARY KEY,

    exam_id INT NOT NULL,
    student_id INT NOT NULL,

    attempt_number INT NOT NULL DEFAULT 1,

    answers JSON,

    marks_obtained DECIMAL(6,2),

    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    submitted_at DATETIME,

    status ENUM('in_progress', 'submitted', 'graded')
        DEFAULT 'in_progress',

    UNIQUE KEY unique_exam_attempt
        (exam_id, student_id, attempt_number),

    FOREIGN KEY (exam_id)
        REFERENCES exams(exam_id)
        ON DELETE CASCADE,

    FOREIGN KEY (student_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
);


-- =====================================================
-- 13. GRADES
-- Folders: teachers/manage_grade/ and students/grades/
-- =====================================================

CREATE TABLE IF NOT EXISTS grades (
    grade_id INT AUTO_INCREMENT PRIMARY KEY,

    student_id INT NOT NULL,
    course_id INT NOT NULL,
    teacher_id INT NOT NULL,

    total_marks DECIMAL(6,2) DEFAULT 100,
    marks_obtained DECIMAL(6,2) NOT NULL,

    grade_letter VARCHAR(5),

    feedback TEXT,

    graded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY unique_student_course_grade
        (student_id, course_id),

    FOREIGN KEY (student_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE,

    FOREIGN KEY (course_id)
        REFERENCES courses(course_id)
        ON DELETE CASCADE,

    FOREIGN KEY (teacher_id)
        REFERENCES users(user_id)
        ON DELETE RESTRICT
);


-- =====================================================
-- 14. CERTIFICATES
-- Folder: students/certificates/
-- =====================================================

CREATE TABLE IF NOT EXISTS certificates (
    certificate_id INT AUTO_INCREMENT PRIMARY KEY,

    student_id INT NOT NULL,
    course_id INT NOT NULL,

    certificate_code VARCHAR(100) NOT NULL UNIQUE,

    issue_date DATE NOT NULL,

    certificate_url VARCHAR(500),

    status ENUM('issued', 'revoked')
        DEFAULT 'issued',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY unique_student_course_certificate
        (student_id, course_id),

    FOREIGN KEY (student_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE,

    FOREIGN KEY (course_id)
        REFERENCES courses(course_id)
        ON DELETE CASCADE
);


-- =====================================================
-- 15. VERIFY ALL TABLES
-- =====================================================

SHOW TABLES;
USE elearning_db;

CREATE TABLE lesson_progress (
    progress_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    lesson_id INT NOT NULL,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY unique_student_lesson (student_id, lesson_id),

    CONSTRAINT fk_progress_student
        FOREIGN KEY (student_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_progress_lesson
        FOREIGN KEY (lesson_id)
        REFERENCES lessons(lesson_id)
        ON DELETE CASCADE
);USE elearning_db;

ALTER TABLE questions
MODIFY COLUMN question_type
ENUM(
    'multiple_choice',
    'true_false',
    'short_answer',
    'essay'
) NOT NULL,
ADD COLUMN attachment_url VARCHAR(2048) NULL AFTER correct_answer,
ADD COLUMN attachment_type
ENUM('pdf', 'image', 'url') NULL AFTER attachment_url;