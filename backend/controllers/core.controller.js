'use strict';

const db = require('../database');
const { logAudit } = require('../utils/auditLogger');


async function getInstitutions(req, res) {
  let rows = db.prepare('SELECT * FROM institutions ORDER BY id ASC').all();
  if (rows.length === 0) {
    try {
      await db.hydrateFromMongo();
      rows = db.prepare('SELECT * FROM institutions ORDER BY id ASC').all();
    } catch (e) {
      console.warn('Hydration on demand error:', e.message);
    }
  }
  res.json(rows);
}

async function rehydrateSystem(req, res) {
  try {
    await db.hydrateFromMongo();
    const instCount = db.prepare('SELECT COUNT(*) as c FROM institutions').get().c;
    res.json({ success: true, institutions: instCount, message: 'Hydrated successfully from MongoDB Atlas' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

function getInstitutionById(req, res) {
  const row = db.prepare('SELECT * FROM institutions WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Institution not found' });
  res.json(row);
}

function login(req, res) {
  const { username, password, institutionId } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);

  if (!user || user.password_hash !== password) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  // Update institution context if provided
  const instId = institutionId || user.institution_id || 1;
  const institution = db.prepare('SELECT * FROM institutions WHERE id = ?').get(instId);

  logAudit(instId, user.username, user.role, 'Auth', 'LOGIN', `User logged in to ${institution?.name || 'Campus'}`);

  res.json({
    user: {
      id: user.id,
      username: user.username,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      designation: user.designation,
      institution_id: instId
    },
    institution
  });
}

function getDashboardStats(req, res) {
  const instId = req.query.institution_id;
  if (!instId) return res.status(400).json({ error: 'institution_id is required' });

  const totalInstitutions = db.prepare('SELECT COUNT(*) as count FROM institutions').get().count;
  const totalStudents = db.prepare("SELECT COUNT(*) as count FROM students WHERE institution_id = ? AND status = 'Active'").get(instId).count;
  const totalFaculty = db.prepare("SELECT COUNT(*) as count FROM faculty WHERE institution_id = ? AND status = 'Active'").get(instId).count;
  const totalAssessments = db.prepare('SELECT COUNT(*) as count FROM internal_marks WHERE institution_id = ?').get(instId).count;

  const incomeRow = db.prepare('SELECT COALESCE(SUM(total_amount), 0) as total FROM fee_payments WHERE institution_id = ?').get(instId);
  const expenseRow = db.prepare('SELECT COALESCE(SUM(amount), 0) as total FROM expenditures WHERE institution_id = ?').get(instId);

  const inventoryValue = db.prepare('SELECT COALESCE(SUM(total_cost), 0) as total FROM store_inventory WHERE institution_id = ?').get(instId).total;
  const totalBooks = db.prepare('SELECT COALESCE(SUM(total_copies), 0) as total FROM library_books WHERE institution_id = ?').get(instId).total;
  const totalPlacements = db.prepare('SELECT COUNT(*) as count FROM placement_records WHERE institution_id = ?').get(instId).count;
  const totalAlumni = db.prepare('SELECT COUNT(*) as count FROM alumni_records WHERE institution_id = ?').get(instId).count;
  const totalInventoryItems = db.prepare('SELECT COUNT(*) as count FROM store_inventory WHERE institution_id = ?').get(instId).count;
  const lowStockItems = db.prepare('SELECT COUNT(*) as count FROM store_inventory WHERE institution_id = ? AND available_qty <= 0').get(instId).count;
  const distributionsToday = db.prepare("SELECT COUNT(*) as count FROM store_distributions WHERE institution_id = ? AND date(distribution_date) = date('now')").get(instId).count;
  const issuedBooks = db.prepare("SELECT COUNT(*) as count FROM library_circulation WHERE institution_id = ? AND status = 'Issued'").get(instId).count;
  const overdueBooks = db.prepare("SELECT COUNT(*) as count FROM library_circulation WHERE institution_id = ? AND status = 'Issued' AND date(due_date) < date('now')").get(instId).count;
  const lateFineCollectedToday = db.prepare("SELECT COALESCE(SUM(fine_amount), 0) as total FROM library_circulation WHERE institution_id = ? AND date(return_date) = date('now')").get(instId).total;
  const certificatesToday = db.prepare("SELECT COUNT(*) as count FROM generated_documents WHERE institution_id = ? AND date(issue_date) = date('now')").get(instId).count;
  const scholarshipStudents = db.prepare("SELECT COUNT(*) as count FROM students WHERE institution_id = ? AND status = 'Active' AND is_scholarship_eligible = 1").get(instId).count;
  const scholarshipEligibilityRate = totalStudents > 0 ? Math.round((scholarshipStudents / totalStudents) * 100) : 0;

  const presentCount = db.prepare("SELECT COUNT(*) as count FROM student_attendance WHERE institution_id = ? AND date(date) = date('now') AND status = 'Present'").get(instId).count;
  const totalAttRecords = db.prepare("SELECT COUNT(*) as count FROM student_attendance WHERE institution_id = ? AND date(date) = date('now')").get(instId).count;
  const attendanceRate = totalAttRecords > 0 ? Math.round((presentCount / totalAttRecords) * 100) : 0;

  const monthlyEnrollments = db.prepare(`
    SELECT strftime('%Y-%m', created_at) as month, COUNT(*) as count
    FROM students
    WHERE institution_id = ? AND date(created_at) >= date('now', 'start of month', '-11 months')
    GROUP BY strftime('%Y-%m', created_at)
    ORDER BY month
  `).all(instId);
  const monthlyFeeCollections = db.prepare(`
    SELECT strftime('%Y-%m', payment_date) as month, COALESCE(SUM(total_amount), 0) as total
    FROM fee_payments
    WHERE institution_id = ? AND date(payment_date) >= date('now', 'start of month', '-11 months')
    GROUP BY strftime('%Y-%m', payment_date)
    ORDER BY month
  `).all(instId);

  // Recent 5 fee receipts
  const recentFees = db.prepare(`
    SELECT f.*, s.full_name as student_name, s.enrollment_no
    FROM fee_payments f
    JOIN students s ON f.student_id = s.id
    WHERE f.institution_id = ?
    ORDER BY f.payment_date DESC, f.id DESC
    LIMIT 5
  `).all(instId);

  // Recent 5 expenditures
  const recentExpenses = db.prepare(`
    SELECT * FROM expenditures
    WHERE institution_id = ?
    ORDER BY payment_date DESC, id DESC
    LIMIT 5
  `).all(instId);

  res.json({
    totalStudents,
    totalFaculty,
    totalInstitutions,
    totalAssessments,
    studentFacultyRatio: totalFaculty > 0 ? `${(totalStudents / totalFaculty).toFixed(1)} : 1` : null,
    totalIncome: incomeRow.total,
    totalExpenditure: expenseRow.total,
    netBalance: incomeRow.total - expenseRow.total,
    inventoryValue,
    totalBooks,
    totalPlacements,
    totalAlumni,
    totalInventoryItems,
    lowStockItems,
    distributionsToday,
    issuedBooks,
    overdueBooks,
    lateFineCollectedToday,
    certificatesToday,
    scholarshipEligibilityRate,
    attendanceRate,
    monthlyEnrollments,
    monthlyFeeCollections,
    recentFees,
    recentExpenses
  });
}

module.exports = {
  getInstitutions,
  rehydrateSystem,
  getInstitutionById,
  login,
  getDashboardStats
};
