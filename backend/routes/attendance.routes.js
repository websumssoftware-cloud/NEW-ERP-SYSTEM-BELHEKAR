'use strict';

const express = require('express');
const controller = require('../controllers/attendance.controller');

const router = express.Router();

router.get('/attendance/students', controller.getStudentAttendance);
router.post('/attendance/students', controller.saveStudentAttendance);
router.get('/attendance/faculty', controller.getFacultyAttendance);
router.post('/attendance/faculty', controller.saveFacultyAttendance);
router.get('/attendance/payroll', controller.getPayroll);

module.exports = router;
