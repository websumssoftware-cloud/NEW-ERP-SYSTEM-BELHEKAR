'use strict';

const db = require('../database');

function logAudit(instId, username, role, module, action, details, ip = '127.0.0.1') {
  try {
    const stmt = db.prepare(`
      INSERT INTO audit_logs (institution_id, username, role, module, action, details, ip_address)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(instId || 1, username || 'System', role || 'User', module, action, details, ip);
  } catch (err) {
    console.error('Audit log error:', err);
  }
}

module.exports = { logAudit };
