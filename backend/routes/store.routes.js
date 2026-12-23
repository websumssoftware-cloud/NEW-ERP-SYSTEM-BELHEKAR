'use strict';

const express = require('express');
const controller = require('../controllers/store.controller');

const router = express.Router();

router.get('/store/inventory', controller.getInventory);
router.post('/store/inventory', controller.createInventoryItem);
router.get('/store/distributions', controller.getDistributions);
router.post('/store/distributions', controller.createDistribution);

module.exports = router;
