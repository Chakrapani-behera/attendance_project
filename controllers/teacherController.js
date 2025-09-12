import pool from "../config/db.js";
export const markTeacherAttendance = async (req, res) => {
  try {
    const { teacher_id } = req.body;
    if (!teacher_id) {
      return res.status(400).json({ status: "false", message: "Teacher ID is required." });
    }

    // Check if attendance already exists for today
    const [existing] = await pool.query(
      "SELECT 1 FROM teacher_attendance WHERE teacher_id = ? AND attendance_date = CURRENT_DATE",
      [teacher_id]
    );

    if (existing.length > 0) {
      return res.status(200).json({
        status: "true",
        message: "Attendance already marked for today."
      });
    }

    // Insert attendance for today
    await pool.query(
      "INSERT INTO teacher_attendance (teacher_id, attendance_date) VALUES (?, CURRENT_DATE)",
      [teacher_id]
    );

    return res.status(200).json({
      status: "true",
      message: "Attendance marked successfully."
    });
  } catch (error) {
    console.error("Error marking teacher attendance:", error);
    return res.status(500).json({
      status: "false",
      message: "An internal server error occurred."
    });
  }
};
// Teacher views attendance by class name and subject (no assignment check)
export const viewClassAttendance = async (req, res) => {
  try {
    const { teacher_id, class_name, subject } = req.body;

    if (!teacher_id || !class_name || !subject) {
      return res.status(400).json({ status: "false", message: "Teacher ID, class name, and subject are required." });
    }

    // Get the class_id from class name
    const [classRows] = await pool.query(
      "SELECT class_id FROM class_room WHERE class_name = ?",
      [class_name]
    );
    if (classRows.length === 0) {
      return res.status(404).json({ status: "false", message: "Class not found." });
    }
    const class_id = classRows[0].class_id;
    // Retrieve attendance for all students in this class and subject
    const [attendanceRecords] = await pool.query(
      `SELECT s.student_id, s.student_name, sa.total_no_of_classes, sa.total_no_of_attended
       FROM student s
       JOIN student_attendance sa ON s.student_id = sa.student_id
       WHERE s.class_id = ? AND sa.subject = ?`,
      [class_id, subject]
    );
    return res.status(200).json({
      status: "true",
      attendance: attendanceRecords
    });
  } catch (error) {
    console.error("Error retrieving attendance:", error);
    return res.status(500).json({ status: "false", message: "Internal server error." });
  }
};
// Fetch all classes
export const getClasses = async (req, res) => {
  const [rows] = await pool.query("SELECT class_id, class_name FROM class_room");
  res.json({ classes: rows });
};
export const getSubjects = async (req, res) => {
  try {
    const { className } = req.query;
    if (!className) return res.status(400).json({ message: "className is required" });

    const [classRows] = await pool.query(
      "SELECT class_id FROM class_room WHERE class_name = ?",
      [className]
    );
    if (classRows.length === 0) 
      return res.status(404).json({ subjects: [], message: "Class not found" });
    const class_id = classRows[0].class_id;
    const [subjects] = await pool.query(
      "SELECT DISTINCT subject FROM timetable WHERE class_id = ?",
      [class_id]
    );
    res.json({ subjects: subjects.map(s => s.subject) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};





