# QuizMaster - Online Quiz Application

A production-ready full-stack Online Quiz Application built with **Spring Boot**, **React**, **MySQL**, and **JWT**.

---

## 🛠️ Local Development Setup

Follow these steps to run the application locally on your machine.

### 1. Database Setup (MySQL)
1. Ensure **MySQL 8.0+** is installed and running.
2. Create a database named `quiz_db`.
3. (Optional) Run the initialization script found in `sql/init.sql` to pre-seed the database.
4. The backend uses the following default credentials (update in `backend/src/main/resources/application.properties` if needed):
   - **Username**: `root`
   - **Password**: `root`

### 2. Backend Setup (Spring Boot)
1. Open a terminal in the `backend` directory.
2. Run the application using Maven:
   ```bash
   mvn spring-boot:run
   ```
   - The API will be available at: [http://localhost:8080](http://localhost:8080)

### 3. Frontend Setup (React + Vite)
1. Open a terminal in the `frontend` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   - The application will be available at: [http://localhost:3000](http://localhost:3000)

---

## 👥 System Access (Sample Data)

The system is pre-seeded with initial accounts:

### 1. Admin / Trainer
- **Username**: `admin`
- **Password**: `admin123`
- **Capabilities**: Manage Subjects, Topics, Question Bank, and Schedule Quizzes.

### 2. Student
- **Username**: `student`
- **Password**: `student123`
- **Capabilities**: View today's quizzes, take time-bound exams, and view performance results.

---

## 🛠️ Tech Stack

* **Backend**: Java 17, Spring Boot 3.2.4, Maven, JPA/Hibernate, MySQL 8.
* **Security**: JWT (JSON Web Tokens), BCrypt password hashing, Spring Security.
* **Frontend**: React 18, Vite, Tailwind CSS, Lucide Icons, Axios.

---

## 🧠 Key Features

- **JWT Authentication**: Secure stateless authentication with role-based access control.
- **Dynamic Content**: Create subjects, hierarchical topics, and questions (MCQ/Descriptive).
- **Time-Bound Quizzes**: Quizzes are scheduled for specific dates and have countdown timers.
- **Interactive Quiz Interface**: 
    - Real-time question navigation panel.
    - Color-coded status (Red: Not attempted, Green: Attempted, Orange: Viewing).
    - Auto-submit functionality when time expires.
- **Performance Analytics**: Detailed result summary with percentage and marks for students.

---

## 📂 Project Structure

```bash
/
├── backend/            # Spring Boot Maven Project
├── frontend/           # React Vite + Tailwind Project
└── sql/                # Seed scripts (init.sql)
```

---

## ⚙️ Requirements
- **JDK 17** or higher.
- **Node.js** (v18+) and **npm**.
- **MySQL 8.0**.
- **Maven** (optional, you can use `./mvnw` if present).
