'use strict';

const express = require('express');
const controller = require('../controllers/system.controller');

const router = express.Router();

router.get('/audit-logs', controller.getAuditLogs);
router.get('/mongo/status', controller.getMongoStatus);
router.get('/system/backup', controller.createSystemBackup);

module.exports = router;
