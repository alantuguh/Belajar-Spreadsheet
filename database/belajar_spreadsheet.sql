CREATE DATABASE IF NOT EXISTS belajar_spreadsheet
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE belajar_spreadsheet;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  student_class VARCHAR(30) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student','teacher') NOT NULL DEFAULT 'student',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  chapter TINYINT UNSIGNED NOT NULL,
  score TINYINT UNSIGNED NOT NULL,
  correct_count TINYINT UNSIGNED NOT NULL,
  answers_json JSON NOT NULL,
  completed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_attempt_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_attempt_user_chapter(user_id, chapter),
  INDEX idx_attempt_completed(completed_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reflections (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  chapter TINYINT UNSIGNED NOT NULL,
  response TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reflection_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_reflection_chapter(chapter)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS teacher_questions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  chapter TINYINT UNSIGNED NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NULL,
  status ENUM('new','answered') NOT NULL DEFAULT 'new',
  answered_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  answered_at TIMESTAMP NULL,
  CONSTRAINT fk_question_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_question_teacher FOREIGN KEY(answered_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_question_status(status, created_at)
) ENGINE=InnoDB;

-- Buat akun guru dengan mendaftar melalui aplikasi terlebih dahulu,
-- lalu ubah role akun tersebut secara manual melalui phpMyAdmin:
-- UPDATE users SET role='teacher' WHERE email='guru@sekolah.sch.id';
-- Jangan menyediakan pilihan role guru pada formulir pendaftaran publik.
