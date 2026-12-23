'use strict';

const express = require('express');
const controller = require('../controllers/core.controller');

const router = express.Router();

router.get('/institutions', controller.getInstitutions);
router.all('/system/rehydrate', controller.rehydrateSystem);
router.get('/institutions/:id', controller.getInstitutionById);
router.post('/auth/login', controller.login);
router.get('/dashboard/stats', controller.getDashboardStats);

module.exports = router;
