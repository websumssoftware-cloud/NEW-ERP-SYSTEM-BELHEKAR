'use strict';

const db = require('../database');
const { logAudit } = require('../utils/auditLogger');


function getAccountSummary(req, res) {
  const instId = req.query.institution_id || 1;

  // Breakdown of Income (A)
  const tuitionRow = db.prepare('SELECT COALESCE(SUM(tuition_fee + development_fee), 0) as amt FROM fee_payments WHERE institution_id = ?').get(instId);
  const examRow = db.prepare('SELECT COALESCE(SUM(exam_fee + registration_fee + other_fee), 0) as amt FROM fee_payments WHERE institution_id = ?').get(instId);
  const certRow = db.prepare('SELECT COALESCE(SUM(bonafide_fee + form15a_fee + lc_fee), 0) as amt FROM fee_payments WHERE institution_id = ?').get(instId);
  const scholarshipRow = db.prepare('SELECT COALESCE(SUM(scholarship_adjusted), 0) as amt FROM fee_payments WHERE institution_id = ?').get(instId);
  const totalIncomeRow = db.prepare('SELECT COALESCE(SUM(total_amount), 0) as total FROM fee_payments WHERE institution_id = ?').get(instId);

  // Breakdown of Expenditure (B)
  const staffPayroll = db.prepare("SELECT COALESCE(SUM(amount), 0) as amt FROM expenditures WHERE institution_id = ? AND category = 'Staff Payroll'").get(instId);
  const pettyCash = db.prepare("SELECT COALESCE(SUM(amount), 0) as amt FROM expenditures WHERE institution_id = ? AND category = 'Petty Cash Voucher'").get(instId);
  const bankCheque = db.prepare("SELECT COALESCE(SUM(amount), 0) as amt FROM expenditures WHERE institution_id = ? AND category = 'Bank Cheque'").get(instId);
  const vendorBills = db.prepare("SELECT COALESCE(SUM(amount), 0) as amt FROM expenditures WHERE institution_id = ? AND category = 'Vendor Bill Settlement'").get(instId);
  const totalExpRow = db.prepare('SELECT COALESCE(SUM(amount), 0) as total FROM expenditures WHERE institution_id = ?').get(instId);

  res.json({
    income: {
      tuitionAndDev: tuitionRow.amt,
      examAndOther: examRow.amt,
      certificateFees: certRow.amt,
      govtScholarshipAdjusted: scholarshipRow.amt,
      totalIncome: totalIncomeRow.total
    },
    expenditure: {
      staffPayroll: staffPayroll.amt,
      pettyCashVouchers: pettyCash.amt,
      bankChequeDisburse: bankCheque.amt,
      vendorBills: vendorBills.amt,
      totalExpenditure: totalExpRow.total
    },
    netBalance: totalIncomeRow.total - totalExpRow.total
  });
}

function getFees(req, res) {
  const { institution_id, search } = req.query;
  let query = `
    SELECT fp.*, s.full_name as student_name, s.enrollment_no, s.department, s.current_year
    FROM fee_payments fp
    JOIN students s ON fp.student_id = s.id
    WHERE fp.institution_id = ?
  `;
  const params = [institution_id || 1];

  if (search) {
    query += ' AND (fp.receipt_no LIKE ? OR s.full_name LIKE ? OR s.enrollment_no LIKE ?)';
    const s = `%${search}%`;
    params.push(s, s, s);
  }

  query += ' ORDER BY fp.payment_date DESC, fp.id DESC';
  res.json(db.prepare(query).all(...params));
}

function createFee(req, res) {
  const body = req.body;
  const receipt_no = body.receipt_no || `REC-${new Date().getFullYear()}-${Date.now().toString().slice(-5)}`;

  const total_amount =
    Number(body.tuition_fee || 0) +
    Number(body.development_fee || 0) +
    Number(body.exam_fee || 0) +
    Number(body.registration_fee || 0) +
    Number(body.bonafide_fee || 0) +
    Number(body.form15a_fee || 0) +
    Number(body.lc_fee || 0) +
    Number(body.hostel_fee || 0) +
    Number(body.transport_fee || 0) +
    Number(body.other_fee || 0) -
    Number(body.scholarship_adjusted || 0);

  const stmt = db.prepare(`
    INSERT INTO fee_payments (
      institution_id, receipt_no, student_id, payment_date, tuition_fee, development_fee,
      exam_fee, registration_fee, bonafide_fee, form15a_fee, lc_fee, hostel_fee,
      transport_fee, other_fee, scholarship_adjusted, total_amount, payment_mode,
      ref_transaction_no, remarks, created_by
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?
    )
  `);

  stmt.run(
    body.institution_id || 1,
    receipt_no,
    body.student_id,
    body.payment_date || new Date().toISOString().split('T')[0],
    Number(body.tuition_fee || 0),
    Number(body.development_fee || 0),
    Number(body.exam_fee || 0),
    Number(body.registration_fee || 0),
    Number(body.bonafide_fee || 0),
    Number(body.form15a_fee || 0),
    Number(body.lc_fee || 0),
    Number(body.hostel_fee || 0),
    Number(body.transport_fee || 0),
    Number(body.other_fee || 0),
    Number(body.scholarship_adjusted || 0),
    total_amount,
    body.payment_mode || 'Cash',
    body.ref_transaction_no || '',
    body.remarks || '',
    body.created_by || 'Accounts Desk'
  );

  logAudit(body.institution_id, 'Account', 'Account', 'Finance', 'FEE_RECEIPT', `Generated fee receipt ${receipt_no} of amount Rs. ${total_amount}`);
  res.json({ success: true, receipt_no, total_amount });
}

function getExpenditures(req, res) {
  const { institution_id, category } = req.query;
  let query = 'SELECT * FROM expenditures WHERE institution_id = ?';
  const params = [institution_id || 1];

  if (category) {
    query += ' AND category = ?';
    params.push(category);
  }

  query += ' ORDER BY payment_date DESC, id DESC';
  res.json(db.prepare(query).all(...params));
}

function createExpenditure(req, res) {
  const body = req.body;
  const voucher_no = body.voucher_no || `VOU-${new Date().getFullYear()}-${Date.now().toString().slice(-5)}`;

  const stmt = db.prepare(`
    INSERT INTO expenditures (
      institution_id, voucher_no, payment_date, category, payee_name, amount, payment_mode, cheque_no, description, approved_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    body.institution_id || 1,
    voucher_no,
    body.payment_date || new Date().toISOString().split('T')[0],
    body.category,
    body.payee_name,
    Number(body.amount),
    body.payment_mode || 'Cash',
    body.cheque_no || '',
    body.description || '',
    body.approved_by || 'Principal / Admin'
  );

  logAudit(body.institution_id, 'Account', 'Account', 'Finance', 'EXPENDITURE', `Created expense voucher ${voucher_no} for ${body.payee_name} (Rs. ${body.amount})`);
  res.json({ success: true, voucher_no });
}

function getScholarships(req, res) {
  const { institution_id } = req.query;
  const rows = db.prepare(`
    SELECT id, full_name, enrollment_no, department, category, cap_type,
           tuition_fee, is_scholarship_eligible, scholarship_inst1_status, scholarship_inst2_status
    FROM students
    WHERE institution_id = ? AND is_scholarship_eligible = 1
    ORDER BY full_name ASC
  `).all(institution_id || 1);
  res.json(rows);
}

function updateScholarship(req, res) {
  const { inst1_status, inst2_status } = req.body;
  db.prepare(`
    UPDATE students
    SET scholarship_inst1_status = ?, scholarship_inst2_status = ?
    WHERE id = ?
  `).run(inst1_status, inst2_status, req.params.id);
  res.json({ success: true });
}

module.exports = {
  getAccountSummary,
  getFees,
  createFee,
  getExpenditures,
  createExpenditure,
  getScholarships,
  updateScholarship
};
