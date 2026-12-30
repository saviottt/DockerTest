CREATE DATABASE IF NOT EXISTS student_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_db;

CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_code VARCHAR(20) NOT NULL UNIQUE,
  first_name VARCHAR(60) NOT NULL,
  last_name VARCHAR(60) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  phone VARCHAR(25) DEFAULT NULL,
  date_of_birth DATE DEFAULT NULL,
  gender ENUM('Male', 'Female', 'Other', 'Prefer not to say') DEFAULT 'Prefer not to say',
  department VARCHAR(80) NOT NULL,
  year_level TINYINT NOT NULL DEFAULT 1,
  gpa DECIMAL(3, 2) DEFAULT NULL,
  status ENUM('Active', 'Inactive', 'Graduated', 'Suspended') NOT NULL DEFAULT 'Active',
  enrollment_date DATE NOT NULL,
  address TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_year_level CHECK (year_level BETWEEN 1 AND 4),
  CONSTRAINT chk_gpa CHECK (gpa IS NULL OR (gpa >= 0.00 AND gpa <= 4.00)),
  INDEX idx_students_name (last_name, first_name),
  INDEX idx_students_department (department),
  INDEX idx_students_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO students (
  student_code, first_name, last_name, email, phone, date_of_birth,
  gender, department, year_level, gpa, status, enrollment_date, address
) VALUES
  ('STU-2026-001', 'Aarav', 'Sharma', 'aarav.sharma@university.edu', '+91-9876543210', '2005-03-14', 'Male', 'Computer Science', 3, 3.85, 'Active', '2024-08-15', '12 MG Road, Bengaluru'),
  ('STU-2026-002', 'Maya', 'Patel', 'maya.patel@university.edu', '+91-9811223344', '2006-07-22', 'Female', 'Data Science', 2, 3.92, 'Active', '2025-08-12', '48 Navrangpura, Ahmedabad'),
  ('STU-2026-003', 'Liam', 'Chen', 'liam.chen@university.edu', '+1-415-555-0192', '2004-11-05', 'Male', 'Electrical Engineering', 4, 3.64, 'Active', '2023-08-20', '210 Market St, San Francisco'),
  ('STU-2026-004', 'Sofia', 'Martinez', 'sofia.martinez@university.edu', '+1-312-555-0148', '2003-01-30', 'Female', 'Mechanical Engineering', 4, 3.78, 'Graduated', '2022-08-18', '742 Lake Shore Dr, Chicago'),
  ('STU-2026-005', 'Rohan', 'Verma', 'rohan.verma@university.edu', '+91-9822334455', '2006-05-19', 'Male', 'Computer Science', 2, 3.41, 'Active', '2025-08-12', '9 Park Street, Kolkata'),
  ('STU-2026-006', 'Emma', 'Johnson', 'emma.johnson@university.edu', '+1-617-555-0173', '2007-02-11', 'Female', 'Biotechnology', 1, 3.70, 'Active', '2026-08-14', '55 Beacon Hill, Boston'),
  ('STU-2026-007', 'Noah', 'Williams', 'noah.williams@university.edu', '+1-206-555-0164', '2004-09-08', 'Male', 'Mathematics', 3, 2.95, 'Inactive', '2024-08-15', '18 Pine St, Seattle'),
  ('STU-2026-008', 'Ananya', 'Nair', 'ananya.nair@university.edu', '+91-9845012345', '2005-12-03', 'Female', 'Data Science', 3, 3.88, 'Active', '2024-08-15', '27 Marine Drive, Kochi'),
  ('STU-2026-009', 'Lucas', 'Brown', 'lucas.brown@university.edu', '+1-512-555-0121', '2003-06-25', 'Male', 'Physics', 4, 3.55, 'Graduated', '2022-08-18', '301 Congress Ave, Austin'),
  ('STU-2026-010', 'Priya', 'Reddy', 'priya.reddy@university.edu', '+91-9866001122', '2007-04-17', 'Female', 'Computer Science', 1, 3.60, 'Active', '2026-08-14', '88 Jubilee Hills, Hyderabad');
