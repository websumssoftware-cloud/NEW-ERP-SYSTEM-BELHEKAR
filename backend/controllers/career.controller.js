'use strict';

const db = require('../database');
const { logAudit } = require('../utils/auditLogger');


function getPlacements(req, res) {
  const { institution_id } = req.query;
  const rows = db.prepare('SELECT * FROM placement_records WHERE institution_id = ? ORDER BY id DESC').all(institution_id || 1);
  res.json(rows);
}

function createPlacement(req, res) {
  const body = req.body;
  const stmt = db.prepare(`
    INSERT INTO placement_records (institution_id, student_id, student_name, enrollment_no, academic_year, department, company_name, ctc_package_lpa, designation)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
    body.institution_id || 1,
    body.student_id || null,
    body.student_name,
    body.enrollment_no,
    body.academic_year || '2024-25',
    body.department,
    body.company_name,
    Number(body.ctc_package_lpa),
    body.designation || 'Trainee'
  );
  res.json({ success: true });
}

function getAlumni(req, res) {
  const { institution_id } = req.query;
  const rows = db.prepare('SELECT * FROM alumni_records WHERE institution_id = ? ORDER BY passing_year DESC, id DESC').all(institution_id || 1);
  res.json(rows);
}

function createAlumni(req, res) {
  const body = req.body;
  const stmt = db.prepare(`
    INSERT INTO alumni_records (institution_id, student_id, student_name, enrollment_no, passing_year, department, current_company, current_designation, ctc_lpa, higher_studies, email, mobile_no, city)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
    body.institution_id || 1,
    body.student_id || null,
    body.student_name,
    body.enrollment_no,
    body.passing_year,
    body.department,
    body.current_company || '',
    body.current_designation || '',
    Number(body.ctc_lpa) || 0,
    body.higher_studies || '',
    body.email || '',
    body.mobile_no || '',
    body.city || ''
  );
  res.json({ success: true });
}

function migrateStudentToAlumni(req, res) {
  const { studentId } = req.params;
  const { current_company, current_designation, ctc_lpa, city } = req.body;

  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId);
  if (!student) return res.status(404).json({ error: 'Student not found' });

  // Mark student as Graduated
  db.prepare("UPDATE students SET status = 'Graduated' WHERE id = ?").run(studentId);

  // Insert into alumni records
  const stmt = db.prepare(`
    INSERT INTO alumni_records (
      institution_id, student_id, student_name, enrollment_no, passing_year,
      department, current_company, current_designation, ctc_lpa, email, mobile_no, city
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    student.institution_id,
    student.id,
    student.full_name,
    student.enrollment_no,
    new Date().getFullYear().toString(),
    student.department,
    current_company || 'Employed / Self-Employed',
    current_designation || 'Associate',
    Number(ctc_lpa) || 4.5,
    student.email,
    student.mobile_no,
    city || student.birth_place || 'Pune'
  );

  logAudit(student.institution_id, 'Clerk', 'Clerk', 'Alumni', 'MIGRATE', `Migrated student ${student.full_name} (${student.enrollment_no}) to Alumni register`);
  res.json({ success: true, message: `Successfully graduated & migrated ${student.full_name} to Alumni Register!` });
}

module.exports = {
  getPlacements,
  createPlacement,
  getAlumni,
  createAlumni,
  migrateStudentToAlumni
};
