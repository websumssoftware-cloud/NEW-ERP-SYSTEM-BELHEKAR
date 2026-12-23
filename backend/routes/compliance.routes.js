'use strict';

const express = require('express');
const controller = require('../controllers/compliance.controller');

const router = express.Router();

router.get('/compliance/naac', controller.getNaacCompliance);
router.get('/compliance/nba', controller.getNbaCompliance);

module.exports = router;
