'use strict';

const db = require('../database');
const { logAudit } = require('../utils/auditLogger');


function getInventory(req, res) {
  const { institution_id, search } = req.query;
  let query = 'SELECT * FROM store_inventory WHERE institution_id = ?';
  const params = [institution_id || 1];

  if (search) {
    query += ' AND (material_name LIKE ? OR supplier_name LIKE ? OR category LIKE ?)';
    const s = `%${search}%`;
    params.push(s, s, s);
  }

  query += ' ORDER BY id DESC';
  res.json(db.prepare(query).all(...params));
}

function createInventoryItem(req, res) {
  const body = req.body;
  const total_cost = Number(body.received_qty) * Number(body.rate);

  const stmt = db.prepare(`
    INSERT INTO store_inventory (
      institution_id, supplier_name, receipt_date, material_name, category, unit, received_qty, rate, total_cost, available_qty, location
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    body.institution_id || 1,
    body.supplier_name,
    body.receipt_date || new Date().toISOString().split('T')[0],
    body.material_name,
    body.category || 'General',
    body.unit || 'Nos',
    Number(body.received_qty),
    Number(body.rate),
    total_cost,
    Number(body.received_qty),
    body.location || 'Store Warehouse'
  );

  logAudit(body.institution_id, 'Store', 'Store', 'Inventory', 'STOCK_INWARD', `Added ${body.received_qty} of ${body.material_name} from ${body.supplier_name}`);
  res.json({ success: true });
}

function getDistributions(req, res) {
  const { institution_id } = req.query;
  const rows = db.prepare(`
    SELECT sd.*, si.material_name, si.unit
    FROM store_distributions sd
    JOIN store_inventory si ON sd.item_id = si.id
    WHERE sd.institution_id = ?
    ORDER BY sd.distribution_date DESC, sd.id DESC
  `).all(institution_id || 1);
  res.json(rows);
}

function createDistribution(req, res) {
  const { institution_id, item_id, recipient_name, recipient_type, target_institution, department, distributed_qty, remarks } = req.body;

  const item = db.prepare('SELECT * FROM store_inventory WHERE id = ?').get(item_id);
  if (!item) return res.status(404).json({ error: 'Item not found in store inventory' });

  const qty = Number(distributed_qty);
  if (item.available_qty < qty) {
    return res.status(400).json({ error: `Insufficient stock! Available: ${item.available_qty}, Requested: ${qty}` });
  }

  const remaining = item.available_qty - qty;

  // Transaction: deduct stock and record distribution
  const tx = db.transaction(() => {
    db.prepare('UPDATE store_inventory SET available_qty = ? WHERE id = ?').run(remaining, item_id);
    db.prepare(`
      INSERT INTO store_distributions (
        institution_id, item_id, distribution_date, recipient_name, recipient_type, target_institution, department, distributed_qty, remaining_qty, remarks
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      institution_id || 1,
      item_id,
      new Date().toISOString().split('T')[0],
      recipient_name,
      recipient_type || 'Person',
      target_institution || 'Belhekar Campus',
      department || 'General',
      qty,
      remaining,
      remarks || ''
    );
  });

  tx();
  logAudit(institution_id, 'Store', 'Store', 'Inventory', 'STOCK_OUTWARD', `Distributed ${qty} ${item.unit} of ${item.material_name} to ${recipient_name}`);
  res.json({ success: true, remaining_qty: remaining });
}

module.exports = {
  getInventory,
  createInventoryItem,
  getDistributions,
  createDistribution
};
