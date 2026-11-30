# Smart Attendance Management System (`attendenceapp`)

A Node.js and Express.js backend API for managing student and teacher attendance, academic timetables, and automated period-based class tracking using MySQL.

It solves the problem of manual, error-prone classroom attendance tracking by automating class-count scheduling from institutional timetables and providing structured CSV bulk-import and attendance-recording endpoints.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Key Features](#key-features)
3. [Screenshots / Demo](#screenshots--demo)
4. [Technology Stack](#technology-stack)
5. [System Architecture](#system-architecture)
6. [Project Structure](#project-structure)
7. [Prerequisites](#prerequisites)
8. [Installation and Setup](#installation-and-setup)
9. [Environment Variables](#environment-variables)
10. [Application Usage](#application-usage)
11. [API Documentation](#api-documentation)
12. [Database Design](#database-design)
13. [Error Handling and Troubleshooting](#error-handling-and-troubleshooting)
14. [Security Considerations](#security-considerations)
15. [Future Improvements](#future-improvements)
16. [Contributing](#contributing)
17. [License](#license)
18. [Contact and Support](#contact-and-support)

---

## Project Overview

### What the Application Does
The Smart Attendance Management System is a backend REST API that manages institutional attendance data. It allows administrators to bulk-upload student, teacher, and timetable records via CSV files, automatically schedules daily attendance class-count increments based on period timings, and provides endpoints for students to mark and view their subject-wise attendance.

### Why It Was Developed
Manual attendance registers are time-consuming, difficult to audit, and prone to proxy attendance. This backend was built to centralize timetable, classroom geolocation, student, and teacher records in a relational database and automate period-based attendance tracking.

### Target Users
- **Administrators:** Upload and maintain student rosters, teacher directories, and class timetables.
- **Students:** Mark attendance during active class periods and view subject-wise attendance summaries.
- **Teachers:** View class and subject attendance records and record daily teacher presence (routes partially implemented; see [Key Features](#key-features)).

### Main Objectives
- Streamline onboarding of students, teachers, and timetables through CSV bulk imports.
- Automate total class count tracking at the start of every scheduled period (Monday–Saturday).
- Prevent duplicate attendance entries within the same period window.
- Lay the groundwork for face-recognition and geolocation-verified student attendance, as well as goal assignment when a teacher is absent.

---

## Key Features

### Implemented Features
- **CSV Bulk Import (Admin):** Upload `.csv` files using `multer` and `csv-parser` to insert or update students, teachers, and timetables in MySQL (`ON DUPLICATE KEY UPDATE` for students and teachers).
- **Automated Attendance Initialization:** Uploading a timetable automatically initializes `student_attendance` records (`total_no_of_classes = 0`, `total_no_of_attended = 0`) for every student and subject in their assigned class.
- **Cron-Based Period Scheduler:** On server startup, [`initializeAttendanceScheduler`](./helpers/attendanceSchedular.js) reads all period start times from the `periods` table and schedules `node-cron` jobs (Monday–Saturday) to increment `total_no_of_classes` when the assigned teacher has marked attendance for the day.
- **Student Attendance Tracking:** Students can view their subject-wise attendance (`total_no_of_classes` and `total_no_of_attended`) and submit attendance requests during an active period.
- **MySQL Connection Pooling:** Configured via [`config/db.js`](./config/db.js) using environment variables.

### Work in Progress / Incomplete Features
The following components exist partially in the codebase and are **not yet complete or active**:
- **Teacher API Routes:** [`routes/teacherRoutes.js`](./routes/teacherRoutes.js) defines endpoints for listing classes, fetching subjects, and viewing class attendance, and [`controllers/teacherController.js`](./controllers/teacherController.js) implements `markTeacherAttendance`, but `teacherRoutes` is currently commented out in [`server.js`](./server.js) and `markTeacherAttendance` is not bound to a route.
- **Face Authentication & Geolocation Verification:** [`helpers/faceAuthHelper.js`](./helpers/faceAuthHelper.js) is a placeholder containing browser-side `navigator.geolocation` syntax and an unimplemented `face_authenticationUsingPython` call. It does not currently return a verification result in Node.js.
- **Absent-Teacher Goal Assignment:** [`controllers/studentController.js`](./controllers/studentController.js) and [`helpers/attendanceHelper.js`](./helpers/attendanceHelper.js) call `assignGoalsIfTeacherAbsent(class_id, subject)` when a teacher is absent, but this function is not yet defined.
- **Authentication & Role-Based Authorization:** [`middlewares/authMiddleware.js`](./middlewares/authMiddleware.js) provides `requireRole(role)` and [`sql/schema.sql`](./sql/schema.sql) defines a `users` table with `bcrypt` hashes, but login/signup endpoints and token/session middleware are not yet implemented.

---

## Screenshots / Demo

No frontend UI, screenshots, or live demo links are currently available in this repository, as the project currently consists solely of a backend REST API.

---

## Technology Stack

| Category | Technology | Purpose |
| :--- | :--- | :--- |
| **Runtime** | Node.js (ES Modules) | Server-side JavaScript runtime (`"type": "module"`) |
| **Backend Framework** | Express.js (`^5.1.0`) | HTTP server and REST API routing |
| **Database** | MySQL (`mysql2/promise`) | Relational data storage and connection pooling |
| **File Uploads** | Multer (`^2.0.2`) | Handling `multipart/form-data` CSV uploads |
| **CSV Parsing** | csv-parser (`^3.2.0`) | Streaming and parsing uploaded CSV files |
| **Task Scheduling** | node-cron (`^4.2.1`) | Scheduling period-based attendance jobs |
| **Environment Config** | dotenv (`^17.2.2`) | Loading environment variables from `.env` |
| **Security (Installed)** | bcrypt (`^6.0.0`) | Listed in `package.json` for password hashing |

> **Note:** There is no frontend framework or AI/ML service implementation currently in this repository (face recognition is only a placeholder stub).

---

## System Architecture

The application follows a layered MVC-style backend architecture:

1. **Client / API Consumer** (e.g., Postman, cURL, or a future frontend) sends HTTP requests to the Express server.
2. **Routes** ([`routes/`](./routes/)) validate upload file types (via `multer`) and forward requests to controllers.
3. **Controllers** ([`controllers/`](./controllers/)) handle request validation, CSV parsing, and response formatting.
4. **Helpers & Scheduler** ([`helpers/`](./helpers/)) encapsulate period lookup, attendance initialization, cron scheduling, and face-authentication stubs.
5. **Database Layer** ([`config/db.js`](./config/db.js)) manages a `mysql2/promise` connection pool to the MySQL `attendance` database.

```mermaid
flowchart LR
    Client["Client (Postman / cURL / Future UI)"] -->|"HTTP / JSON & CSV"| Express["Express Server (server.js)"]
    Express --> AdminRoutes["Admin Routes (/api/admin)"]
    Express --> StudentRoutes["Student Routes (/api/students)"]
    Express -.->|"Commented Out (WIP)"| TeacherRoutes["Teacher Routes (/api/teachers)"]

    AdminRoutes --> AdminCtrl["adminController.js"]
    StudentRoutes --> StudentCtrl["studentController.js"]
    TeacherRoutes -.-> TeacherCtrl["teacherController.js"]

    AdminCtrl --> Helpers["attendanceHelper.js"]
    StudentCtrl --> Helpers
    StudentCtrl -.->|"Placeholder (WIP)"| FaceAuth["faceAuthHelper.js"]
    Scheduler["attendanceSchedular.js (node-cron)"] --> Helpers

    AdminCtrl --> DB[("MySQL Database\n(attendance)")]
    StudentCtrl --> DB
    TeacherCtrl -.-> DB
    Helpers --> DB
    Scheduler --> DB
```

---

## Project Structure

```text
attendance_project/
├── config/
│   └── db.js                      # MySQL connection pool configuration using dotenv
├── controllers/
│   ├── adminController.js         # CSV upload handlers for students, teachers, and timetable
│   ├── studentController.js       # Student attendance marking and viewing logic
│   └── teacherController.js       # Teacher attendance & class attendance handlers (WIP)
├── helpers/
│   ├── attendanceHelper.js        # Period lookup, attendance initialization & class count increments
│   ├── attendanceSchedular.js     # node-cron scheduler initialized from DB periods
│   └── faceAuthHelper.js          # Placeholder for geolocation & face verification (WIP)
├── middlewares/
│   └── authMiddleware.js          # Role-based access control middleware (not yet wired to routes)
├── routes/
│   ├── adminRoutes.js             # /api/admin endpoints with Multer CSV upload configuration
│   ├── studentRoutes.js           # /api/students endpoints
│   └── teacherRoutes.js           # /api/teachers endpoints (currently commented out in server.js)
├── sql/
│   └── schema.sql                 # MySQL database schema and initial seed data (days, periods, sample class)
├── uploads/                       # Directory where Multer stores uploaded CSV files
├── .gitignore                     # Excludes .env and node_modules/
├── package.json                   # Project metadata and npm dependencies
├── package-lock.json              # Locked dependency tree
└── server.js                      # Application entry point, Express setup, and scheduler startup
```

---

## Prerequisites

- **Node.js:** v18.x or higher recommended (ES Modules `"type": "module"` and Express 5 are used).
- **npm:** Included with Node.js.
- **MySQL Server:** v8.0 or higher (or compatible MySQL/MariaDB server).
- **API Testing Tool (Optional):** Postman, Insomnia, or `curl` for testing endpoints.

---

## Installation and Setup

### 1. Clone the Repository
```bash
git clone https://github.com/Chakrapani-behera/attendance_project.git
cd attendance_project
```

### 2. Install Dependencies
```bash
npm install
```

> **Important:** [`config/db.js`](./config/db.js) imports `mysql2/promise` and [`server.js`](./server.js) imports `body-parser`, which are not explicitly listed in `package.json`. If you encounter a `Cannot find package 'mysql2'` or `body-parser` error, install them explicitly:
> ```bash
> npm install mysql2 body-parser
> ```

### 3. Configure Environment Variables
Create a `.env` file in the root directory (see [Environment Variables](#environment-variables) for details):
```bash
touch .env
```

### 4. Set Up the MySQL Database
Review [`sql/schema.sql`](./sql/schema.sql) before executing it.

> **Warning:** Line 99 of [`sql/schema.sql`](./sql/schema.sql) contains `drop database attendance;` followed by `select` queries for local testing. **Remove or do not execute lines 99–104** when setting up your database, or the newly created database will be dropped immediately.

Run lines 1–98 of `sql/schema.sql` in your MySQL client:
```bash
mysql -u your_mysql_user -p < sql/schema.sql
```
*(After removing `drop database attendance;` from the end of the file.)*

### 5. Ensure the `uploads/` Directory Exists
Multer writes uploaded CSV files to `uploads/`. The directory is already present in the repository; if missing, create it:
```bash
mkdir -p uploads
```

### 6. Start the Server
`package.json` does not define a `start` script, so run the server directly with Node.js:
```bash
node server.js
```

Upon startup, you should see:
```text
Scheduled attendance job for Period 1 at 09:15:00
...
Attendance scheduler initialized based on periods from the database.
Server running on port 5000
```

---

## Environment Variables

Create a `.env` file in the project root with the following variables. **Never commit `.env` to version control.**

| Variable | Description | Required | Example Value |
| :--- | :--- | :--- | :--- |
| `PORT` | Port on which the Express server listens (defaults to `5000` if omitted) | No | `5000` |
| `DB_HOST` | Hostname or IP address of the MySQL server | Yes | `localhost` |
| `DB_USER` | MySQL database username | Yes | `root` |
| `DB_PASSWORD` | MySQL database password | Yes | `your_secure_password` |
| `DB_NAME` | Name of the MySQL database | Yes | `attendance` |

Example `.env` file:
```env
PORT=5000
DB_HOST=localhost
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=attendance
```

---

## Application Usage

Because there is no frontend UI, users and administrators interact with the application via HTTP requests (e.g., Postman or `curl`).

### 1. Administrator Onboarding Workflow
1. **Verify classrooms exist** in the `class_room` table (`schema.sql` seeds `CSE-A` by default).
2. **Upload Teachers CSV** via `POST /api/admin/upload-teachers` with columns: `teacher_id,teacher_name,email`.
3. **Upload Students CSV** via `POST /api/admin/upload-students` with columns: `student_id,roll_no,student_name,class_id,email,phone_number,face_image_path`.
4. **Upload Timetable CSV** via `POST /api/admin/upload-timetable` with columns: `class_id,day_id,period_id,subject,teacher_id`. This also initializes `student_attendance` rows for all enrolled students.

### 2. Automated Daily Class Counting
- While `server.js` is running, `node-cron` triggers at each period's `start_time` (Monday–Saturday).
- For every ongoing class, it checks whether the assigned teacher has an entry in `teacher_attendance` for `CURRENT_DATE`.
- If the teacher is present, `total_no_of_classes` is incremented by `1` for each student in that class.

### 3. Student Attendance Workflow
- **View Attendance:** Send a `POST` request to `/api/students/view-attendance` with `{ "student_id": "..." }` to retrieve subject-wise totals.
- **Mark Attendance:** Send a `POST` request to `/api/students/mark-attendance` with `{ "student_id": "..." }` during an active period. *(Note: Full end-to-end marking is currently blocked by the incomplete `face_authentication` stub in `helpers/faceAuthHelper.js`.)*

---

## API Documentation

**Base URL:** `http://localhost:5000`  
**Authentication:** Not currently enforced on any endpoint (see [Security Considerations](#security-considerations)).

### Health Check

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Returns `"welcome to our project"` |

---

### Admin Endpoints (`/api/admin`)

All admin endpoints accept `multipart/form-data` with a single file field named `file` (`.csv` files only).

#### 1. Upload Students CSV
- **Method & Path:** `POST /api/admin/upload-students`
- **Request Body (`multipart/form-data`):**
  - `file`: CSV file with headers `student_id,roll_no,student_name,class_id,email,phone_number,face_image_path`
- **Success Response (`200 OK`):**
  ```json
  {
    "message": "Students uploaded successfully."
  }
  ```
- **Error Response (`500 Internal Server Error`):**
  ```json
  {
    "error": "Error processing student data."
  }
  ```

#### 2. Upload Teachers CSV
- **Method & Path:** `POST /api/admin/upload-teachers`
- **Request Body (`multipart/form-data`):**
  - `file`: CSV file with headers `teacher_id,teacher_name,email`
- **Success Response (`200 OK`):**
  ```json
  {
    "message": "Teachers uploaded successfully"
  }
  ```

#### 3. Upload Timetable CSV
- **Method & Path:** `POST /api/admin/upload-timetable`
- **Request Body (`multipart/form-data`):**
  - `file`: CSV file with headers `class_id,day_id,period_id,subject,teacher_id`
- **Success Response (`200 OK`):**
  ```json
  {
    "message": "Timetable uploaded and attendance initialized successfully."
  }
  ```

---

### Student Endpoints (`/api/students`)

#### 1. Mark Attendance
- **Method & Path:** `POST /api/students/mark-attendance`
- **Request Body (`application/json`):**
  ```json
  {
    "student_id": "S101"
  }
  ```
- **Success Response (`200 OK`):**
  ```json
  {
    "status": "true",
    "message": "Attendance marked successfully."
  }
  ```
- **Failure Responses (`400 Bad Request`):**
  - Missing `student_id`: `{ "status": "false", "message": "Student ID is required." }`
  - Outside active period / Sunday: `{ "status": "false", "message": "No subject is running at this time." }`
  - Already marked in period window: `{ "status": "false", "message": "Attendance already marked for this period's time window." }`

#### 2. View Attendance
- **Method & Path:** `POST /api/students/view-attendance`
- **Request Body (`application/json`):**
  ```json
  {
    "student_id": "S101"
  }
  ```
- **Success Response (`200 OK`):**
  ```json
  {
    "status": "true",
    "attendance": [
      {
        "subject": "Mathematics",
        "total_no_of_classes": 12,
        "total_no_of_attended": 10
      }
    ]
  }
  ```
- **Error Responses:**
  - `400 Bad Request`: `{ "status": "false", "message": "student_id is required." }`
  - `404 Not Found`: `{ "status": "false", "message": "Student not found." }`

---

### Teacher Endpoints (`/api/teachers`) — *Work in Progress*

> **Status:** Defined in [`routes/teacherRoutes.js`](./routes/teacherRoutes.js) but currently **commented out** in [`server.js`](./server.js).

| Method | Path | Query / Body | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/teachers/classes` | None | Lists all `class_id` and `class_name` rows from `class_room` |
| `GET` | `/api/teachers/subjects` | Query: `?className=CSE-A` | Lists distinct subjects for the given class name |
| `POST` | `/api/teachers/view-attendance` | Body: `{ "teacher_id": 1, "class_name": "CSE-A", "subject": "DBMS" }` | Retrieves student attendance records for a class and subject |

*(Note: `markTeacherAttendance` is implemented in [`controllers/teacherController.js`](./controllers/teacherController.js) but is not yet mapped to a route.)*

---

## Database Design

The MySQL database (`attendance`) is defined in [`sql/schema.sql`](./sql/schema.sql) and consists of the following tables:

| Table | Primary Key | Key Columns & Relationships |
| :--- | :--- | :--- |
| `users` | `email` | `password` (`char(60)` bcrypt hash), `role` (`'student' \| 'teacher' \| 'admin'`) |
| `class_room` | `class_id` | `class_name` (unique), `latitude`, `longitude` |
| `student` | `student_id` | `roll_no`, `student_name`, `class_id` (FK → `class_room`), `email`, `phone_number`, `face_image_path` |
| `teacher` | `teacher_id` | `teacher_name`, `email` |
| `days` | `day_id` | `day_name` (pre-seeded: `monday` through `saturday`) |
| `periods` | `period_id` | `period_number`, `start_time`, `end_time` (pre-seeded: 6 periods from `09:15:00` to `16:15:00`) |
| `timetable` | `timetable_id` | `class_id` (FK → `class_room`), `day_id` (FK → `days`), `period_id` (FK → `periods`), `subject`, `teacher_id` (FK → `teacher`) |
| `student_attendance` | `attendance_id` | `student_id` (FK → `student`), `subject`, `attendance_date`, `attendance_time`, `total_no_of_classes`, `total_no_of_attended`; unique key on `(student_id, subject, attendance_date, attendance_time)` |
| `teacher_attendance` | `attendance_id` | `teacher_id` (FK → `teacher`), `attendance_date`; unique key on `(teacher_id, attendance_date)` |
| `student_goals` | `goal_id` | `student_id` (FK → `student`), `goals`, `created_at` |

---

## Error Handling and Troubleshooting

| Issue | Cause | Resolution |
| :--- | :--- | :--- |
| `Cannot find package 'mysql2'` or `'body-parser'` | `mysql2` and `body-parser` are imported in code but missing from `package.json` | Run `npm install mysql2 body-parser` |
| `Unknown database 'attendance'` or tables missing after running `schema.sql` | Line 99 of `sql/schema.sql` executes `drop database attendance;` | Remove lines 99–104 from `sql/schema.sql` and re-import the schema |
| `ER_ACCESS_DENIED_ERROR` or `ECONNREFUSED` on startup | Incorrect or missing MySQL credentials in `.env`, or MySQL service is stopped | Verify `DB_HOST`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` in `.env` and ensure MySQL is running |
| `Only CSV files are allowed` on upload | Uploaded file does not have `.csv` extension or `text/csv` MIME type | Ensure the file is a valid `.csv` and sent under the form-data key `file` |
| `Student has not attended the class.` when marking attendance | `face_authentication()` in `helpers/faceAuthHelper.js` is an unimplemented stub returning `undefined` | Complete the face-recognition and geolocation integration in `helpers/faceAuthHelper.js` |
| `Cannot GET /api/teachers/...` or `404` | `teacherRoutes` is commented out in `server.js` | Uncomment `teacherRoutes` in `server.js` if testing teacher endpoints |

---

## Security Considerations

- **Environment Variables:** Database credentials are read from `.env` via `dotenv` and excluded from Git via `.gitignore`. Never commit `.env` or hardcode credentials in source files.
- **Password Hashing:** The `users` table is designed for 60-character `bcrypt` hashes, and `bcrypt` is included in `package.json`.
- **Missing Route Protection (Important):** While [`middlewares/authMiddleware.js`](./middlewares/authMiddleware.js) defines `requireRole(role)`, **no authentication middleware (e.g., JWT or session verification) is currently attached to any route**. Before deploying to production, implement user authentication, attach `requireRole` to admin/teacher/student routes, and add input sanitization and rate limiting.
- **Uploaded Files:** Multer stores uploaded CSVs in `uploads/`. Consider cleaning up temporary CSV files after processing (`fs.unlink`) to avoid unbounded disk usage.

---

## Future Improvements

The following items are planned or partially started in the codebase and are **not yet implemented**:
- Complete server-side or Python-backed face recognition and classroom geolocation verification in [`helpers/faceAuthHelper.js`](./helpers/faceAuthHelper.js).
- Implement `assignGoalsIfTeacherAbsent(class_id, subject)` to populate `student_goals` when a scheduled teacher is absent.
- Enable `/api/teachers` routes in [`server.js`](./server.js) and wire `markTeacherAttendance` to a route.
- Implement user authentication (login/register using `users` table and `bcrypt`) and apply `requireRole` middleware across all protected endpoints.
- Add automated tests (`npm test` is currently a placeholder) and add `mysql2` and `body-parser` explicitly to `package.json`.
- Build a frontend web or mobile client for students, teachers, and administrators.

---

## Contributing

Contributions are welcome! To contribute:

1. **Fork** the repository.
2. **Create a feature branch:**
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Commit your changes** with clear, descriptive messages:
   ```bash
   git commit -m "Add <description of change>"
   ```
4. **Push to your branch:**
   ```bash
   git push origin feature/your-feature-name
   ```
5. **Open a Pull Request** against the `main` branch describing your changes.

---

## License

This project is licensed under the **ISC License**, as specified in [`package.json`](./package.json). *(Note: No standalone `LICENSE` file is currently present in the repository root.)*

---

## Contact and Support

- **Repository:** [https://github.com/Chakrapani-behera/attendance_project](https://github.com/Chakrapani-behera/attendance_project)
- **Issues & Support:** Open an issue in the [GitHub Issues](https://github.com/Chakrapani-behera/attendance_project/issues) tab for bug reports or feature requests.
