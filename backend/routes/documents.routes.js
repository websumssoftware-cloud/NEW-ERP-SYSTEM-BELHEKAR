'use strict';

const express = require('express');
const controller = require('../controllers/documents.controller');

const router = express.Router();

router.get('/documents/templates', controller.getDocumentTemplates);
router.post('/documents/save', controller.saveDocument);

module.exports = router;
