-- Create Database if not exists
CREATE DATABASE IF NOT EXISTS quiz_db;
USE quiz_db;

-- Initial Admin Account (Password: admin123)
-- BCrypt for 'admin123' is $2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.TVuHOn2
INSERT INTO users (username, email, password, role) 
VALUES ('admin', 'admin@quizapp.com', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.TVuHOn2', 'ROLE_ADMIN');

-- Initial Student Account (Password: student123)
-- BCrypt for 'student123' is $2a$10$EblZqNptyYvcLm/VwDCVAuBjzZOAK7qzUi7wrGlZBSfpxXC8G1WmO
INSERT INTO users (username, email, password, role) 
VALUES ('student', 'student@quizapp.com', '$2a$10$EblZqNptyYvcLm/VwDCVAuBjzZOAK7qzUi7wrGlZBSfpxXC8G1WmO', 'ROLE_STUDENT');

-- Initial Subjects
INSERT INTO subjects (name) VALUES ('Java Programming'), ('Web Development'), ('Database Management');

-- Initial Topics
INSERT INTO topics (name, subject_id) VALUES ('Core Java Basics', 1), ('React Fundamentals', 2), ('SQL Queries', 3);

-- Initial Questions
INSERT INTO questions (text, type, mark, topic_id, correct_answer, code_snippet) 
VALUES 
('Which of the following is NOT a Java primitive type?', 'MCQ', 1, 1, 'String', 'int x = 10;\nlong y = 20L;'),
('What is the default value of a boolean variable in Java?', 'MCQ', 1, 1, 'false', NULL),
('React is a _______ library.', 'MCQ', 1, 2, 'JavaScript', 'import React from "react";'),
('Which hook is used to handle side effects in functional components?', 'MCQ', 1, 2, 'useEffect', 'useEffect(() => {\n  console.log("Mounted");\n}, []);'),
('What does SQL stand for?', 'MCQ', 1, 3, 'Structured Query Language', 'SELECT * FROM users;');

-- Question Options
INSERT INTO question_options (question_id, option_text) VALUES 
(1, 'int'), (1, 'double'), (1, 'boolean'), (1, 'String'),
(2, 'true'), (2, 'false'), (2, 'null'), (2, '0'),
(3, 'Java'), (3, 'JavaScript'), (3, 'Python'), (3, 'C++'),
(4, 'useState'), (4, 'useEffect'), (4, 'useContext'), (4, 'useReducer'),
(5, 'Structured Question List'), (5, 'Structured Query Language'), (5, 'Simple Query Language'), (5, 'Standard Query List');
