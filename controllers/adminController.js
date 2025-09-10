import pool from "../config/db.js";
import csvParser from "csv-parser";
import fs from "fs";
import {initializeStudentAttendance} from "../helpers/attendanceHelper.js"

export const uploadStudentCSV = async (req, res) => {
  try {
    const results = [];
    fs.createReadStream(req.file.path)
      .pipe(csvParser())
      .on("data", (row) => results.push(row))
      .on("end", async () => {
        try {
          for (const student of results) {
            await pool.query(
              `INSERT INTO student (student_id, roll_no, student_name, class_id, phone_number, gmail, department, face_image_path) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)
               ON DUPLICATE KEY UPDATE 
                 roll_no = VALUES(roll_no),
                 student_name = VALUES(student_name),
                 class_id = VALUES(class_id),
                 phone_number = VALUES(phone_number),
                 gmail = VALUES(gmail),
                 department = VALUES(department),
                 face_image_path = VALUES(face_image_path)`,
              [
                student.student_id,
                student.roll_no,
                student.student_name,
                student.class_id || null,
                student.phone_number,
                student.gmail,
                student.department,
                student.face_image_path
              ]
            );
          }

          res.status(200).json({ message: "Students uploaded successfully." });
        } catch (dbError) {
          console.error("Database error:", dbError);
          res.status(500).json({ error: "Error processing student data." });
        }
      })
      .on("error", (fileError) => {
        console.error("File reading error:", fileError);
        res.status(500).json({ error: "Error reading CSV file." });
      });
  } catch (error) {
    console.error("Unexpected error:", error);
    res.status(500).json({ error: "Error uploading students." });
  }
};
export const uploadTimetableCSV = async (req, res) => {
  try {
    const results = [];
    console.log("Uploaded file:", req.file);
    fs.createReadStream(req.file.path)
      .pipe(csvParser())
      .on("data", (row) => results.push(row))
      .on("end", async () => {
        try {
          // Insert each row into the timetable
          for (const period of results) {
            await pool.query(
              "INSERT INTO timetable (class_id, day_id, period_id, subject, teacher_id) VALUES (?, ?, ?, ?, ?)",
              [
                period.class_id,
                period.day_id,
                period.period_id,
                period.subject,
                period.teacher_id || null  // handle optional teacher_id
              ]
            );
          }
          // After all timetable rows are inserted, initialize attendance
          await initializeStudentAttendance();
          // Send success response
          res.status(200).json({ message: "Timetable uploaded and attendance initialized successfully." });
        } catch (dbError) {
          console.error("Database error:", dbError);
          res.status(500).json({ error: "Error processing timetable data." });
        }
      })
      .on("error", (err) => {
        console.error("File read error:", err);
        res.status(500).json({ error: "Error reading the CSV file." });
      });
  } catch (error) {
    console.error("Unexpected error:", error);
    res.status(500).json({ error: "Error uploading timetable." });
  }
};

export const uploadTeacherCSV = async (req, res) => {
  try {
    const results = [];
    fs.createReadStream(req.file.path)
      .pipe(csvParser())
      .on("data", (row) => results.push(row))
      .on("end", async () => {
        for (const teacher of results) {
          await pool.query(
            `INSERT INTO teacher (teacher_name, email) 
             VALUES (?, ?)
             ON DUPLICATE KEY UPDATE 
               teacher_name = VALUES(teacher_name),
               email = VALUES(email)`,
            [teacher.teacher_name, teacher.email]
          );
        }
        res.json({ message: "Teachers uploaded successfully" });
      });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error uploading teachers" });
  }
};

