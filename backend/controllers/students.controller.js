'use strict';

const db = require('../database');
const { logAudit } = require('../utils/auditLogger');


function getStudents(req, res) {
  const { institution_id, search, department, year, status } = req.query;
  let query = 'SELECT * FROM students WHERE 1=1';
  const params = [];

  if (institution_id) {
    query += ' AND institution_id = ?';
    params.push(institution_id);
  }
  if (status) {
    query += ' AND status = ?';
    params.push(status);
  }
  if (department) {
    query += ' AND (department = ? OR department LIKE ?)';
    params.push(department, `%${department}%`);
  }
  if (year) {
    query += ' AND current_year = ?';
    params.push(year);
  }
  if (search) {
    query += ' AND (full_name LIKE ? OR enrollment_no LIKE ? OR application_id LIKE ? OR aadhar_no LIKE ?)';
    const s = `%${search}%`;
    params.push(s, s, s, s);
  }

  query += ' ORDER BY id DESC';
  const rows = db.prepare(query).all(...params);
  res.json(rows);
}

function getStudentById(req, res) {
  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
  if (!student) return res.status(404).json({ error: 'Student not found' });

  // Also get payment history
  const payments = db.prepare('SELECT * FROM fee_payments WHERE student_id = ? ORDER BY payment_date DESC').all(req.params.id);
  // Also get internal marks
  const marks = db.prepare('SELECT * FROM internal_marks WHERE student_id = ? ORDER BY id DESC').all(req.params.id);
  // Also get attendance records
  const attendance = db.prepare('SELECT * FROM student_attendance WHERE student_id = ? ORDER BY date DESC LIMIT 30').all(req.params.id);

  res.json({
    ...student,
    payments,
    marks,
    attendance
  });
}

function createStudent(req, res) {
  const body = req.body;
  try {
    const stmt = db.prepare(`
      INSERT INTO students (
        institution_id, application_id, enrollment_no, abc_id, department, admission_year, current_year,
        full_name, dob, gender, category, cap_type, birth_place, father_name, mother_name,
        mobile_no, parent_mobile, address, email, aadhar_no, photo_url,
        registration_fee, tuition_fee, development_fee, exam_fee, other_fee,
        is_scholarship_eligible, scholarship_inst1_status, scholarship_inst2_status
      ) VALUES (
        @institution_id, @application_id, @enrollment_no, @abc_id, @department, @admission_year, @current_year,
        @full_name, @dob, @gender, @category, @cap_type, @birth_place, @father_name, @mother_name,
        @mobile_no, @parent_mobile, @address, @email, @aadhar_no, @photo_url,
        @registration_fee, @tuition_fee, @development_fee, @exam_fee, @other_fee,
        @is_scholarship_eligible, @scholarship_inst1_status, @scholarship_inst2_status
      )
    `);

    const result = stmt.run({
      institution_id: body.institution_id || 1,
      application_id: body.application_id || `APP-${Date.now().toString().slice(-6)}`,
      enrollment_no: body.enrollment_no || `ENR-${Date.now().toString().slice(-6)}`,
      abc_id: body.abc_id || '',
      department: body.department || 'General',
      admission_year: body.admission_year || '2025-26',
      current_year: body.current_year || 'First Year',
      full_name: body.full_name,
      dob: body.dob || null,
      gender: body.gender || 'Other',
      category: body.category || 'General',
      cap_type: body.cap_type || 'CAP Level-I',
      birth_place: body.birth_place || '',
      father_name: body.father_name || '',
      mother_name: body.mother_name || '',
      mobile_no: body.mobile_no || '',
      parent_mobile: body.parent_mobile || '',
      address: body.address || '',
      email: body.email || '',
      aadhar_no: body.aadhar_no || '',
      photo_url: body.photo_url || '',
      registration_fee: Number(body.registration_fee) || 0,
      tuition_fee: Number(body.tuition_fee) || 0,
      development_fee: Number(body.development_fee) || 0,
      exam_fee: Number(body.exam_fee) || 0,
      other_fee: Number(body.other_fee) || 0,
      is_scholarship_eligible: body.is_scholarship_eligible ? 1 : 0,
      scholarship_inst1_status: body.scholarship_inst1_status || 'Pending',
      scholarship_inst2_status: body.scholarship_inst2_status || 'Pending'
    });

    logAudit(body.institution_id, body.currentUser || 'Admin', 'Admin', 'Student', 'CREATE', `Created student ${body.full_name} (${body.enrollment_no})`);
    res.json({ success: true, id: result.lastInsertRowid });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

function updateStudentById(req, res) {
  const body = req.body;
  try {
    const stmt = db.prepare(`
      UPDATE students SET
        application_id = @application_id, enrollment_no = @enrollment_no, abc_id = @abc_id,
        department = @department, admission_year = @admission_year, current_year = @current_year,
        full_name = @full_name, dob = @dob, gender = @gender, category = @category,
        cap_type = @cap_type, birth_place = @birth_place, father_name = @father_name,
        mother_name = @mother_name, mobile_no = @mobile_no, parent_mobile = @parent_mobile,
        address = @address, email = @email, aadhar_no = @aadhar_no,
        registration_fee = @registration_fee, tuition_fee = @tuition_fee,
        development_fee = @development_fee, exam_fee = @exam_fee, other_fee = @other_fee,
        is_scholarship_eligible = @is_scholarship_eligible,
        scholarship_inst1_status = @scholarship_inst1_status,
        scholarship_inst2_status = @scholarship_inst2_status,
        status = @status
      WHERE id = @id
    `);

    stmt.run({
      ...body,
      id: req.params.id,
      is_scholarship_eligible: body.is_scholarship_eligible ? 1 : 0
    });

    logAudit(body.institution_id, body.currentUser || 'User', 'Admin', 'Student', 'UPDATE', `Updated student ID ${req.params.id} (${body.full_name})`);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

function deleteStudentById(req, res) {
  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
  if (!student) return res.status(404).json({ error: 'Student not found' });
  db.prepare('DELETE FROM students WHERE id = ?').run(req.params.id);
  logAudit(student.institution_id, 'User', 'Admin', 'Student', 'DELETE', `Deleted student ${student.full_name} (${student.enrollment_no})`);
  res.json({ success: true });
}

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudentById,
  deleteStudentById
};
