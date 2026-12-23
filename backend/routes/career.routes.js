'use strict';

const express = require('express');
const controller = require('../controllers/career.controller');

const router = express.Router();

router.get('/placements', controller.getPlacements);
router.post('/placements', controller.createPlacement);
router.get('/alumni', controller.getAlumni);
router.post('/alumni', controller.createAlumni);
router.post('/alumni/migrate/:studentId', controller.migrateStudentToAlumni);

module.exports = router;
