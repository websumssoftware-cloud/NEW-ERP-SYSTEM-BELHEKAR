'use strict';

const express = require('express');
const controller = require('../controllers/finance.controller');

const router = express.Router();

router.get('/accounts/summary', controller.getAccountSummary);
router.get('/accounts/fees', controller.getFees);
router.post('/accounts/fees', controller.createFee);
router.get('/accounts/expenditures', controller.getExpenditures);
router.post('/accounts/expenditures', controller.createExpenditure);
router.get('/accounts/scholarships', controller.getScholarships);
router.put('/accounts/scholarships/:id', controller.updateScholarship);

module.exports = router;
