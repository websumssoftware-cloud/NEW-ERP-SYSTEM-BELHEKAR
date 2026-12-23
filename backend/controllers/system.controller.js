'use strict';

const db = require('../database');
const { logAudit } = require('../utils/auditLogger');


function getAuditLogs(req, res) {
  const { institution_id, limit = 50 } = req.query;
  let query = 'SELECT * FROM audit_logs WHERE 1=1';
  const params = [];

  if (institution_id) {
    query += ' AND institution_id = ?';
    params.push(institution_id);
  }

  query += ' ORDER BY id DESC LIMIT ?';
  params.push(Number(limit));

  res.json(db.prepare(query).all(...params));
}

async function getMongoStatus(req, res) {
  try {
    const mongo = require('../mongo');
    const state = mongo.mongoose.connection.readyState;
    const states = ['Disconnected', 'Connected', 'Connecting', 'Disconnecting'];

    let collections = {};
    if (state === 1) {
      collections = {
        institutions: await mongo.Institution.countDocuments(),
        users: await mongo.User.countDocuments(),
        students: await mongo.Student.countDocuments(),
        faculty: await mongo.Faculty.countDocuments(),
        feePayments: await mongo.FeePayment.countDocuments(),
        expenditures: await mongo.Expenditure.countDocuments(),
        storeInventory: await mongo.StoreInventory.countDocuments(),
        libraryBooks: await mongo.LibraryBook.countDocuments()
      };
    }

    res.json({
      status: states[state] || 'Unknown',
      readyState: state,
      database: mongo.mongoose.connection.name || 'belhekar_erp',
      collections
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function createSystemBackup(req, res) {
  try {
    const backupData = {
      timestamp: new Date().toISOString(),
      institutionCount: db.prepare('SELECT COUNT(*) as count FROM institutions').get().count,
      studentCount: db.prepare('SELECT COUNT(*) as count FROM students').get().count,
      facultyCount: db.prepare('SELECT COUNT(*) as count FROM faculty').get().count,
      financialLogs: {
        feePayments: db.prepare('SELECT * FROM fee_payments ORDER BY id DESC LIMIT 100').all(),
        expenditures: db.prepare('SELECT * FROM expenditures ORDER BY id DESC LIMIT 100').all()
      },
      auditLogs: db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 50').all()
    };

    logAudit(1, 'Admin', 'Admin', 'System', 'BACKUP_CREATED', 'Automated daily backup of financial logs and system registries created');

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=belhekar_erp_backup_${Date.now()}.json`);
    res.json(backupData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = {
  getAuditLogs,
  getMongoStatus,
  createSystemBackup
};
