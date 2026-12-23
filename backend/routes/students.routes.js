'use strict';

const express = require('express');
const controller = require('../controllers/students.controller');

const router = express.Router();

router.get('/students', controller.getStudents);
router.get('/students/:id', controller.getStudentById);
router.post('/students', controller.createStudent);
router.put('/students/:id', controller.updateStudentById);
router.delete('/students/:id', controller.deleteStudentById);

module.exports = router;
