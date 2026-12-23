'use strict';

const db = require('../database');
const { logAudit } = require('../utils/auditLogger');


function getAcademicMarks(req, res) {
  const { institution_id, department, academic_year, subject } = req.query;
  let query = `
    SELECT im.*, s.full_name as student_name, s.enrollment_no
    FROM internal_marks im
    JOIN students s ON im.student_id = s.id
    WHERE im.institution_id = ?
  `;
  const params = [institution_id || 1];

  if (department) {
    query += ' AND im.department = ?';
    params.push(department);
  }
  if (academic_year) {
    query += ' AND im.academic_year = ?';
    params.push(academic_year);
  }
  if (subject) {
    query += ' AND im.subject = ?';
    params.push(subject);
  }

  query += ' ORDER BY s.full_name ASC';
  res.json(db.prepare(query).all(...params));
}

function saveAcademicMarks(req, res) {
  const { institution_id, records } = req.body;
  const insertOrUpdate = db.prepare(`
    INSERT INTO internal_marks (
      institution_id, student_id, department, academic_year, subject,
      k3_score, k5_score, k6_score, max_k3, max_k5, max_k6, total_score, max_total, remarks
    ) VALUES (
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, ?, ?
    )
  `);

  const tx = db.transaction((list) => {
    for (const r of list) {
      const max_k3 = Number(r.max_k3) || 20;
      const max_k5 = Number(r.max_k5) || 20;
      const max_k6 = Number(r.max_k6) || 20;

      // Validation: Marks cannot exceed maximum limits
      const k3 = Math.min(Number(r.k3_score) || 0, max_k3);
      const k5 = Math.min(Number(r.k5_score) || 0, max_k5);
      const k6 = Math.min(Number(r.k6_score) || 0, max_k6);
      const total = k3 + k5 + k6;

      insertOrUpdate.run(
        institution_id || 1,
        r.student_id,
        r.department,
        r.academic_year || '2025-26',
        r.subject,
        k3, k5, k6,
        max_k3, max_k5, max_k6,
        total,
        max_k3 + max_k5 + max_k6,
        r.remarks || ''
      );
    }
  });

  tx(records);
  logAudit(institution_id, 'Faculty', 'Faculty', 'Academics', 'MARKS_ENTRY', `Saved K3/K5/K6 internal marks for ${records.length} students`);
  res.json({ success: true, count: records.length });
}

module.exports = {
  getAcademicMarks,
  saveAcademicMarks
};
