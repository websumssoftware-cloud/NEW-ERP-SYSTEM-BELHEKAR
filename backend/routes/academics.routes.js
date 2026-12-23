'use strict';

const express = require('express');
const controller = require('../controllers/academics.controller');

const router = express.Router();

router.get('/academics/marks', controller.getAcademicMarks);
router.post('/academics/marks', controller.saveAcademicMarks);

module.exports = router;
