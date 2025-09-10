import pool from "../config/db.js";

export const markTeacherAttendance = async (req, res) => {
  try {
    const { teacher_id } = req.body;

    if (!teacher_id) {
      return res.status(400).json({ status: "false", message: "Teacher ID is required." });
    }

    // Try to insert attendance, ignore if already present
    await pool.query(
      `INSERT INTO teacher_attendance (teacher_id) VALUES (?) 
       ON DUPLICATE KEY UPDATE marked_at = CURRENT_TIMESTAMP`,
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
