'use strict';

const db = require('../database');


function getBiometricDevices(req, res) {
  const rows = db.prepare('SELECT * FROM biometric_devices ORDER BY id ASC').all();
  res.json(rows);
}

function syncBiometrics(req, res) {
  res.status(503).json({ error: 'Biometric hardware sync is not connected to a live device source.' });
}

module.exports = {
  getBiometricDevices,
  syncBiometrics
};
