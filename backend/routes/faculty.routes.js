'use strict';

const express = require('express');
const controller = require('../controllers/faculty.controller');

const router = express.Router();

router.get('/faculty', controller.getFaculty);
router.get('/faculty/me', controller.getFacultyMe);
router.get('/faculty/:id', controller.getFacultyById);
router.post('/faculty', controller.createFaculty);
router.put('/faculty/:id', controller.updateFacultyById);
router.delete('/faculty/:id', controller.deleteFacultyById);

module.exports = router;
