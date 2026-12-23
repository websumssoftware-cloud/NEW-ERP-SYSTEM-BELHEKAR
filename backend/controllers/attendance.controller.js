'use strict';

const db = require('../database');


function getStudentAttendance(req, res) {
  const { institution_id, date, department } = req.query;
  const d = date || new Date().toISOString().split('T')[0];

  const rows = db.prepare(`
    SELECT sa.*, s.full_name, s.enrollment_no, s.department, s.current_year
    FROM student_attendance sa
    JOIN students s ON sa.student_id = s.id
    WHERE sa.institution_id = ? AND sa.date = ?
    ORDER BY s.full_name ASC
  `).all(institution_id || 1, d);

  res.json(rows);
}

function saveStudentAttendance(req, res) {
  const { institution_id, records } = req.body;
  const insertOrReplace = db.prepare(`
    INSERT INTO student_attendance (institution_id, student_id, date, status, in_time, out_time, duration_minutes, source, subject)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const tx = db.transaction((list) => {
    for (const r of list) {
      insertOrReplace.run(
        institution_id || 1,
        r.student_id,
        r.date,
        r.status,
        r.in_time || null,
        r.out_time || null,
        r.duration_minutes || (r.status === 'Present' ? 420 : 0),
        r.source || 'Manual',
        r.subject || 'All Subjects'
      );
    }
  });

  tx(records);
  res.json({ success: true, count: records.length });
}

function getFacultyAttendance(req, res) {
  const { institution_id, date } = req.query;
  const d = date || new Date().toISOString().split('T')[0];

  const rows = db.prepare(`
    SELECT fa.*, f.full_name, f.designation, f.department, f.base_salary
    FROM faculty_attendance fa
    JOIN faculty f ON fa.faculty_id = f.id
    WHERE fa.institution_id = ? AND fa.date = ?
    ORDER BY f.full_name ASC
  `).all(institution_id || 1, d);

  res.json(rows);
}

function saveFacultyAttendance(req, res) {
  const { institution_id, records } = req.body;
  const insertStmt = db.prepare(`
    INSERT INTO faculty_attendance (institution_id, faculty_id, date, status, in_time, out_time, duration_minutes, source)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const tx = db.transaction((list) => {
    for (const r of list) {
      insertStmt.run(
        institution_id || 1,
        r.faculty_id,
        r.date,
        r.status,
        r.in_time || null,
        r.out_time || null,
        r.duration_minutes || (r.status === 'Present' ? 480 : 0),
        r.source || 'Manual'
      );
    }
  });

  tx(records);
  res.json({ success: true, count: records.length });
}

function getPayroll(req, res) {
  const { institution_id, month, year } = req.query;
  const currentMonth = month || (new Date().getMonth() + 1);
  const currentYear = year || new Date().getFullYear();

  const faculties = db.prepare("SELECT * FROM faculty WHERE institution_id = ? AND status = 'Active'").all(institution_id || 1);

  const payrollSheet = faculties.map(f => {
    // Total working days in month (assume standard 26 days)
    const totalWorkingDays = 26;
    // Count attendance logs for this faculty
    const attCount = db.prepare(`
      SELECT
        SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) as presentDays,
        SUM(CASE WHEN status = 'Half-Day' THEN 0.5 ELSE 0 END) as halfDays,
        SUM(CASE WHEN status = 'Absent' THEN 1 ELSE 0 END) as absentDays
      FROM faculty_attendance
      WHERE faculty_id = ? AND strftime('%m', date) = ? AND strftime('%Y', date) = ?
    `).get(f.id, String(currentMonth).padStart(2, '0'), String(currentYear));

    const presentDays = (attCount?.presentDays || 24) + (attCount?.halfDays || 0);
    const absentDays = attCount?.absentDays || 2;
    const perDaySalary = Math.round(f.base_salary / totalWorkingDays);
    const grossSalary = f.base_salary;
    const leaveDeduction = Math.round(absentDays * (perDaySalary * 0.5)); // 50% paid casual allowance
    const pfDeduction = Math.round(grossSalary * 0.05); // 5% PF
    const netSalary = grossSalary - leaveDeduction - pfDeduction;

    return {
      faculty_id: f.id,
      full_name: f.full_name,
      department: f.department,
      designation: f.designation,
      bank_account_no: f.bank_account_no,
      bank_ifsc: f.bank_ifsc,
      pan_no: f.pan_no,
      totalWorkingDays,
      presentDays,
      absentDays,
      grossSalary,
      leaveDeduction,
      pfDeduction,
      netSalary,
      status: 'Ready for Disbursement'
    };
  });

  res.json({
    month: currentMonth,
    year: currentYear,
    sheet: payrollSheet,
    totalDisbursement: payrollSheet.reduce((acc, cur) => acc + cur.netSalary, 0)
  });
}

module.exports = {
  getStudentAttendance,
  saveStudentAttendance,
  getFacultyAttendance,
  saveFacultyAttendance,
  getPayroll
};
