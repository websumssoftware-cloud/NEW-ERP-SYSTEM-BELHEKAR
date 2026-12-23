'use strict';

const express = require('express');

const router = express.Router();

router.use(require('./core.routes'));
router.use(require('./students.routes'));
router.use(require('./faculty.routes'));
router.use(require('./attendance.routes'));
router.use(require('./academics.routes'));
router.use(require('./career.routes'));
router.use(require('./finance.routes'));
router.use(require('./store.routes'));
router.use(require('./library.routes'));
router.use(require('./documents.routes'));
router.use(require('./compliance.routes'));
router.use(require('./biometrics.routes'));
router.use(require('./system.routes'));

module.exports = router;
