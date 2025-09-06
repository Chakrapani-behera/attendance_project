import pool from "../config/db.js";
import csvParser from "csv-parser";
import fs from "fs";

export const uploadStudentCSV = async (req, res) => {
  try {
    const results = [];
    fs.createReadStream(req.file.path)
      .pipe(csvParser())
      .on("data", (row) => results.push(row))
      .on("end", async () => {
        for (const student of results) {
          await pool.query(
  `INSERT INTO student (student_id, roll_no, student_name, class_id, phone_number,face_image_path) 
   VALUES (?, ?, ?, ?, ?,?)
   ON DUPLICATE KEY UPDATE 
     roll_no = VALUES(roll_no),
     student_name = VALUES(student_name),
     class_id = VALUES(class_id),
     phone_number = VALUES(phone_number)`,
  [student.student_id, student.roll_no, student.student_name, student.class_id || null, student.phone_number,student.face_image_path]
)
        }
        res.json({ message: "Students uploaded successfully" });
      });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error uploading students" });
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
        for (const period of results) {
          await pool.query(
  "INSERT INTO timetable (class_id, day_id, period_id, subject, teacher_id) VALUES (?, ?, ?, ?, ?)",
  [
    period.class_id,   // maps to class_id
    period.day_id,     // maps to day_id (instead of day_of_week)
    period.period_id,  // maps to period_id (instead of start_time/end_time)
    period.subject,    // same as before
    period.teacher_id  // optional, can be null
  ]
);
        }
        res.json({ message: "Timetable uploaded successfully" });
      });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error uploading timetable" });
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

