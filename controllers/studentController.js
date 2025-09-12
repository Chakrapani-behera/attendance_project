import pool from "../config/db.js";
import { currentRunningSubject } from "../helpers/attendanceHelper.js";
import { face_authentication } from "../helpers/faceAuthHelper.js"; // Assuming this is where it's from

export const markAttendance = async (req, res) => {
  try {
    const { student_id } = req.body;
    if (!student_id) {
      return res.status(400).json({ status: "false", message: "Student ID is required." });
    }
    // Call attendance function
    const result = await someAttendanceFunction(student_id);

    return res.status(result.status === "true" ? 200 : 400).json(result);

  } catch (error) {
    console.error("Error marking attendance:", error);
    return res.status(500).json({
      status: "false",
      message: "An internal server error occurred."
    });
  }
};

const someAttendanceFunction = async (student_id) => {
  try {
    // Get the currently running subject (including start_time and end_time)
    const currentSubject = await currentRunningSubject(student_id);

    if (!currentSubject || !currentSubject.subject) {
      return { status: "false", message: "No subject is running at this time." };
    }

    const { subject, class_id, teacher_id, start_time, end_time } = currentSubject;
    const attendance_date = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

    // Get student's face image path
    const [studentRows] = await pool.query(
      "SELECT face_image_path FROM student WHERE student_id = ?",
      [student_id]
    );

    if (studentRows.length === 0) {
      return { status: "false", message: "Student not found." };
    }

    const face_image_path = studentRows[0].face_image_path;

    if (!face_image_path) {
      return { status: "false", message: "No face image available for the student." };
    }

    // Get class location
    const [classRows] = await pool.query(
      "SELECT latitude, longitude FROM class_room WHERE class_id = ?",
      [class_id]
    );

    if (classRows.length === 0) {
      return { status: "false", message: "Class not found." };
    }

    const class_location = {
      lat: classRows[0].latitude,
      lon: classRows[0].longitude
    };
    // Check if the student attended the class using face authentication with image path and location
    const hasAttendedClass = await face_authentication(face_image_path, class_location);

    if (!hasAttendedClass) {
      return { status: "false", message: "Student has not attended the class." };
    }
    // Check if the teacher has marked attendance today
    const [teacherPresence] = await pool.query(
      "SELECT 1 FROM teacher_attendance WHERE teacher_id = ? AND attendance_date = CURRENT_DATE LIMIT 1",
      [teacher_id]
    );

    if (teacherPresence.length === 0) {
      // Teacher is absent → assign goals instead of incrementing attendance
      await assignGoalsIfTeacherAbsent(class_id, subject);
      return { status: "false", message: "Teacher is absent. Goals have been assigned to students." };
    }

    // Check if attendance for this time window is already marked
    const [existingAttendance] = await pool.query(
      `SELECT 1 FROM student_attendance 
       WHERE student_id = ? AND subject = ? AND attendance_date = ? AND attendance_time BETWEEN ? AND ? LIMIT 1`,
      [student_id, subject, attendance_date, start_time, end_time]
    );

    if (existingAttendance.length > 0) {
      return { status: "false", message: "Attendance already marked for this period's time window." };
    }

    // Insert new attendance record with current time within the period's window
    const attendance_time = new Date().toTimeString().split(" ")[0]; // "HH:MM:SS"

    await pool.query(
      `INSERT INTO student_attendance 
       (student_id, subject, attendance_date, attendance_time, total_no_of_classes, total_no_of_attended)
       VALUES (?, ?, ?, ?, 1, 1)`,
      [student_id, subject, attendance_date, attendance_time]
    );

    return { status: "true", message: "Attendance marked successfully." };

  } catch (error) {
    console.error("Error marking attendance:", error);
    return { status: "false", message: "An error occurred while marking attendance." };
  }
};
export const viewAttendance = async (req, res) => {
  try {
    const { student_id } = req.body;
    if (!student_id) {
      return res.status(400).json({ status: "false", message: "student_id is required." });
    }
    // Find the student record by student_id
    const [studentRows] = await pool.query(
      "SELECT student_id FROM student WHERE student_id = ?",
      [student_id]
    );
    if (studentRows.length === 0) {
      return res.status(404).json({ status: "false", message: "Student not found." });
    }
    // Get the attendance records
    const [attendance] = await pool.query(
      "SELECT subject, total_no_of_classes, total_no_of_attended FROM student_attendance WHERE student_id = ?",
      [student_id]
    );
    return res.status(200).json({ status: "true", attendance });
  } catch (error) {
    console.error("Error retrieving attendance:", error);
    return res.status(500).json({ status: "false", message: "An error occurred." });
  }
};


