'use strict';

const db = require('../database');
const { logAudit } = require('../utils/auditLogger');


function getFaculty(req, res) {
  const { institution_id, search, department } = req.query;
  let query = 'SELECT * FROM faculty WHERE 1=1';
  const params = [];

  if (institution_id) {
    query += ' AND institution_id = ?';
    params.push(institution_id);
  }
  if (department) {
    query += ' AND department = ?';
    params.push(department);
  }
  if (search) {
    query += ' AND (full_name LIKE ? OR email LIKE ? OR pan_no LIKE ? OR designation LIKE ?)';
    const s = `%${search}%`;
    params.push(s, s, s, s);
  }

  query += ' ORDER BY id DESC';
  res.json(db.prepare(query).all(...params));
}

function getFacultyMe(req, res) {
  const { email, username, institution_id } = req.query;
  if (!institution_id) return res.status(400).json({ error: 'institution_id is required' });
  if (!email && !username) return res.status(400).json({ error: 'A faculty email or username is required' });
  const instId = institution_id;
  let row;

  if (email) {
    row = db.prepare('SELECT * FROM faculty WHERE email = ? AND institution_id = ?').get(email, instId);
  }
  if (!row && username) {
    row = db.prepare('SELECT * FROM faculty WHERE institution_id = ? AND (email LIKE ? OR full_name LIKE ?)').get(
      instId,
      `%${username}%`,
      `%${username}%`
    );
  }
  if (!row) {
    return res.status(404).json({ error: 'Faculty profile not found' });
  }
  res.json(row);
}

function getFacultyById(req, res) {
  const row = db.prepare('SELECT * FROM faculty WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Faculty record not found' });
  res.json(row);
}

function createFaculty(req, res) {
  const body = req.body;
  try {
    const stmt = db.prepare(`
      INSERT INTO faculty (
        institution_id, full_name, dob, gender, category, father_name, mother_name,
        year_of_joining, department, designation, qualification, email, mobile_no, emergency_mobile,
        address, pan_no, aadhar_no, abc_id, bank_account_no, bank_ifsc, bank_branch, base_salary
      ) VALUES (
        @institution_id, @full_name, @dob, @gender, @category, @father_name, @mother_name,
        @year_of_joining, @department, @designation, @qualification, @email, @mobile_no, @emergency_mobile,
        @address, @pan_no, @aadhar_no, @abc_id, @bank_account_no, @bank_ifsc, @bank_branch, @base_salary
      )
    `);

    const result = stmt.run({
      institution_id: body.institution_id || 1,
      full_name: body.full_name,
      dob: body.dob || null,
      gender: body.gender || 'Male',
      category: body.category || 'General',
      father_name: body.father_name || '',
      mother_name: body.mother_name || '',
      year_of_joining: body.year_of_joining || '2024',
      department: body.department || 'Management',
      designation: body.designation || 'Assistant Professor',
      qualification: body.qualification || '',
      email: body.email,
      mobile_no: body.mobile_no || '',
      emergency_mobile: body.emergency_mobile || '',
      address: body.address || '',
      pan_no: body.pan_no || '',
      aadhar_no: body.aadhar_no || '',
      abc_id: body.abc_id || '',
      bank_account_no: body.bank_account_no || '',
      bank_ifsc: body.bank_ifsc || '',
      bank_branch: body.bank_branch || '',
      base_salary: Number(body.base_salary) || 50000
    });

    logAudit(body.institution_id, 'Admin', 'Admin', 'Faculty', 'CREATE', `Added faculty ${body.full_name} (${body.designation})`);
    res.json({ success: true, id: result.lastInsertRowid });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

function updateFacultyById(req, res) {
  const body = req.body;
  try {
    const stmt = db.prepare(`
      UPDATE faculty SET
        full_name = @full_name, dob = @dob, gender = @gender, category = @category,
        father_name = @father_name, mother_name = @mother_name, year_of_joining = @year_of_joining,
        department = @department, designation = @designation, qualification = @qualification,
        email = @email, mobile_no = @mobile_no, emergency_mobile = @emergency_mobile,
        address = @address, pan_no = @pan_no, aadhar_no = @aadhar_no, abc_id = @abc_id,
        bank_account_no = @bank_account_no, bank_ifsc = @bank_ifsc, bank_branch = @bank_branch,
        base_salary = @base_salary, status = @status
      WHERE id = @id
    `);

    stmt.run({
      ...body,
      id: req.params.id
    });

    logAudit(body.institution_id, 'Admin', 'Admin', 'Faculty', 'UPDATE', `Updated faculty ID ${req.params.id}`);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

function deleteFacultyById(req, res) {
  db.prepare('DELETE FROM faculty WHERE id = ?').run(req.params.id);
  res.json({ success: true });
}

module.exports = {
  getFaculty,
  getFacultyMe,
  getFacultyById,
  createFaculty,
  updateFacultyById,
  deleteFacultyById
};
