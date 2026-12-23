'use strict';

const db = require('../database');


function getBooks(req, res) {
  const { institution_id, search } = req.query;
  let query = 'SELECT * FROM library_books WHERE institution_id = ?';
  const params = [institution_id || 1];

  if (search) {
    query += ' AND (title LIKE ? OR accession_no LIKE ? OR author LIKE ? OR category LIKE ?)';
    const s = `%${search}%`;
    params.push(s, s, s, s);
  }

  query += ' ORDER BY accession_no ASC';
  res.json(db.prepare(query).all(...params));
}

function createBook(req, res) {
  const body = req.body;
  const stmt = db.prepare(`
    INSERT INTO library_books (
      institution_id, accession_no, title, author, publisher, edition, category, shelf_location, total_copies, available_copies, price
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    body.institution_id || 1,
    body.accession_no,
    body.title,
    body.author,
    body.publisher || '',
    body.edition || '',
    body.category || 'General',
    body.shelf_location || 'Rack 1',
    Number(body.total_copies) || 1,
    Number(body.total_copies) || 1,
    Number(body.price) || 0
  );

  res.json({ success: true });
}

function getJournals(req, res) {
  const { institution_id, search } = req.query;
  let query = 'SELECT * FROM library_journals WHERE institution_id = ?';
  const params = [institution_id || 1];

  if (search) {
    query += ' AND (title LIKE ? OR accession_no LIKE ? OR issn LIKE ?)';
    const s = `%${search}%`;
    params.push(s, s, s);
  }

  query += ' ORDER BY accession_no ASC';
  res.json(db.prepare(query).all(...params));
}

function createJournal(req, res) {
  const body = req.body;
  const stmt = db.prepare(`
    INSERT INTO library_journals (
      institution_id, accession_no, title, issn, publisher, frequency, volume_issue, subscription_year, shelf_location
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    body.institution_id || 1,
    body.accession_no,
    body.title,
    body.issn || '',
    body.publisher || '',
    body.frequency || 'Monthly',
    body.volume_issue || '',
    body.subscription_year || '2025-26',
    body.shelf_location || 'Journal Rack 1'
  );

  res.json({ success: true });
}

function getCirculation(req, res) {
  const { institution_id } = req.query;
  const rows = db.prepare(`
    SELECT lc.*,
      CASE WHEN lc.item_type = 'Book' THEN lb.title ELSE lj.title END as item_title,
      CASE WHEN lc.item_type = 'Book' THEN lb.accession_no ELSE lj.accession_no END as accession_no,
      CASE WHEN lc.borrower_type = 'Student' THEN s.full_name ELSE f.full_name END as borrower_name
    FROM library_circulation lc
    LEFT JOIN library_books lb ON lc.item_type = 'Book' AND lc.item_id = lb.id
    LEFT JOIN library_journals lj ON lc.item_type = 'Journal' AND lc.item_id = lj.id
    LEFT JOIN students s ON lc.borrower_type = 'Student' AND lc.borrower_id = s.id
    LEFT JOIN faculty f ON lc.borrower_type = 'Faculty' AND lc.borrower_id = f.id
    WHERE lc.institution_id = ?
    ORDER BY lc.id DESC
  `).all(institution_id || 1);

  res.json(rows);
}

function issueLibraryItem(req, res) {
  const { institution_id, item_type, item_id, borrower_type, borrower_id, due_days = 15 } = req.body;
  const today = new Date();
  const dueDate = new Date();
  dueDate.setDate(today.getDate() + Number(due_days));

  const tx = db.transaction(() => {
    if (item_type === 'Book') {
      const book = db.prepare('SELECT available_copies FROM library_books WHERE id = ?').get(item_id);
      if (!book || book.available_copies <= 0) throw new Error('No available copies left in library');
      db.prepare('UPDATE library_books SET available_copies = available_copies - 1 WHERE id = ?').run(item_id);
    }

    db.prepare(`
      INSERT INTO library_circulation (institution_id, item_type, item_id, borrower_type, borrower_id, issue_date, due_date, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'Issued')
    `).run(
      institution_id || 1,
      item_type,
      item_id,
      borrower_type,
      borrower_id,
      today.toISOString().split('T')[0],
      dueDate.toISOString().split('T')[0]
    );
  });

  try {
    tx();
    res.json({ success: true, message: 'Item successfully issued' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

function returnLibraryItem(req, res) {
  const { circulation_id } = req.body;
  const circ = db.prepare('SELECT * FROM library_circulation WHERE id = ?').get(circulation_id);
  if (!circ) return res.status(404).json({ error: 'Circulation record not found' });

  const todayStr = new Date().toISOString().split('T')[0];
  const dueDate = new Date(circ.due_date);
  const returnDate = new Date();
  let fine = 0;

  if (returnDate > dueDate) {
    const diffTime = Math.abs(returnDate - dueDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    fine = diffDays * 2; // Rs. 2 per day late fine
  }

  const tx = db.transaction(() => {
    db.prepare(`
      UPDATE library_circulation
      SET return_date = ?, fine_amount = ?, status = 'Returned'
      WHERE id = ?
    `).run(todayStr, fine, circulation_id);

    if (circ.item_type === 'Book') {
      db.prepare('UPDATE library_books SET available_copies = available_copies + 1 WHERE id = ?').run(circ.item_id);
    }
  });

  tx();
  res.json({ success: true, fine_amount: fine });
}

module.exports = {
  getBooks,
  createBook,
  getJournals,
  createJournal,
  getCirculation,
  issueLibraryItem,
  returnLibraryItem
};
