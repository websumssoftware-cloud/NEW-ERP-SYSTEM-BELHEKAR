'use strict';

const express = require('express');
const controller = require('../controllers/biometrics.controller');

const router = express.Router();

router.get('/biometrics/devices', controller.getBiometricDevices);
router.post('/biometrics/sync', controller.syncBiometrics);

module.exports = router;
