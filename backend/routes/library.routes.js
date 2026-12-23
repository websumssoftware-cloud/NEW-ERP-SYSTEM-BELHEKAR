'use strict';

const express = require('express');
const controller = require('../controllers/library.controller');

const router = express.Router();

router.get('/library/books', controller.getBooks);
router.post('/library/books', controller.createBook);
router.get('/library/journals', controller.getJournals);
router.post('/library/journals', controller.createJournal);
router.get('/library/circulation', controller.getCirculation);
router.post('/library/issue', controller.issueLibraryItem);
router.post('/library/return', controller.returnLibraryItem);

module.exports = router;
