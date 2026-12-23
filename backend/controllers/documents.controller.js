'use strict';

const db = require('../database');
const { logAudit } = require('../utils/auditLogger');


function getDocumentTemplates(req, res) {
  res.json([
    {
      id: 'bonafide',
      name: 'Bonafide Certificate',
      description: 'Official proof of student enrollment & character status for passport, scholarship, bus pass and bank applications',
      code: 'DOC-BONAFIDE'
    },
    {
      id: 'lc',
      name: 'Leaving Certificate (LC) / Transfer Certificate (TC)',
      description: 'Statutory certificate required for graduation, college transfer, board records with conduct and remarks',
      code: 'DOC-LC-TC'
    },
    {
      id: 'form15a',
      name: 'Form 15A (Income / Fee Structure Certificate)',
      description: 'Official verified statement of academic fee dues for bank education loans and employer reimbursement',
      code: 'DOC-15A'
    },
    {
      id: 'validity',
      name: 'Caste Validity Support Letter',
      description: 'Institutional verification letter addressed to Divisional Caste Scrutiny Committee with admission register citations',
      code: 'DOC-VALIDITY'
    }
  ]);
}

function saveDocument(req, res) {
  const { institution_id, student_id, doc_type, payload } = req.body;
  const serial_no = `BEL/${doc_type.toUpperCase()}/${new Date().getFullYear()}/${Date.now().toString().slice(-4)}`;

  const stmt = db.prepare(`
    INSERT INTO generated_documents (institution_id, student_id, doc_type, serial_no, issue_date, academic_year, payload_json, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    institution_id || 1,
    student_id,
    doc_type,
    serial_no,
    new Date().toISOString().split('T')[0],
    payload.academic_year || '2025-26',
    JSON.stringify(payload),
    payload.created_by || 'Registrar Office'
  );

  logAudit(institution_id, 'Clerk', 'Clerk', 'Documents', 'GENERATE', `Issued ${doc_type} certificate (${serial_no}) for student ID ${student_id}`);
  res.json({ success: true, serial_no });
}

module.exports = {
  getDocumentTemplates,
  saveDocument
};
