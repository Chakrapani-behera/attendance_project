import cron from "node-cron";
import pool from "../config/db.js";
import { incrementTotalClassesForOngoing } from "./attendanceHelper.js";
// Function to initialize the scheduler by loading periods from the database
export const initializeAttendanceScheduler = async () => {
  try {
    // Load period_id and start_time from periods table
    const [periods] = await pool.query("SELECT period_id, start_time FROM periods");
    periods.forEach(({ period_id, start_time }) => {
      // Extract hour and minute from start_time (format: HH:MM:SS)
      const [hourStr, minuteStr] = start_time.split(":");
      const hour = parseInt(hourStr, 10);
      const minute = parseInt(minuteStr, 10);
      // Schedule job at this start time, Monday through Saturday (1-6)
      cron.schedule(`${minute} ${hour} * * 1-6`, () => {
        console.log(`Running attendance job for Period ${period_id} at ${start_time}`);
        incrementTotalClassesForOngoing();
      });

      console.log(`Scheduled attendance job for Period ${period_id} at ${start_time}`);
    });
    console.log("Attendance scheduler initialized based on periods from the database.");
  } catch (error) {
    console.error("Error initializing attendance scheduler:", error);
  }
};
