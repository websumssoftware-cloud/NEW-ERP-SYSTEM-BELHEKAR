'use strict';

const db = require('../database');


function getNaacCompliance(req, res) {
  const instId = req.query.institution_id;
  if (!instId) return res.status(400).json({ error: 'institution_id is required' });
  const institution = db.prepare('SELECT * FROM institutions WHERE id = ?').get(instId);
  const studentCount = db.prepare('SELECT COUNT(*) as count FROM students WHERE institution_id = ?').get(instId).count;
  const facultyCount = db.prepare('SELECT COUNT(*) as count FROM faculty WHERE institution_id = ?').get(instId).count;
  const placements = db.prepare('SELECT COUNT(*) as count FROM placement_records WHERE institution_id = ?').get(instId).count;
  const alumni = db.prepare('SELECT COUNT(*) as count FROM alumni_records WHERE institution_id = ?').get(instId).count;

  const ratio = facultyCount > 0 ? `${(studentCount / facultyCount).toFixed(1)} : 1` : null;
  const placementSummary = db.prepare(`
    SELECT COUNT(*) as count, AVG(ctc_package_lpa) as average_ctc
    FROM placement_records WHERE institution_id = ?
  `).get(instId);
  const topRecruiters = db.prepare(`
    SELECT company_name, COUNT(*) as hires
    FROM placement_records
    WHERE institution_id = ?
    GROUP BY company_name
    ORDER BY hires DESC, company_name ASC
    LIMIT 5
  `).all(instId);

  res.json({
    institution: institution?.name,
    metric_2_2_2: {
      title: 'Student - Full Time Teacher Ratio',
      total_students: studentCount,
      total_faculty: facultyCount,
      ratio: ratio,
      naac_benchmark: '15:1 or better'
    },
    metric_5_2_1: {
      title: 'Placement of Outgoing Students and Progression to Higher Education',
      total_placements: placements,
      total_alumni: alumni,
      average_ctc: placementSummary.average_ctc,
      top_recruiters: topRecruiters
    },
    metric_6_2_3: {
      title: 'Implementation of e-governance in areas of operation',
      status: 'Implemented across Administration, Finance and Accounts, Student Admission, Examination & Library',
      erp_suite: 'Belhekar Institutional ERP Enterprise v4.5'
    }
  });
}

function getNbaCompliance(req, res) {
  const instId = req.query.institution_id;
  if (!instId) return res.status(400).json({ error: 'institution_id is required' });
  const marks = db.prepare('SELECT * FROM internal_marks WHERE institution_id = ?').all(instId);

  const attainment = (key, maximumKey) => {
    const maximum = marks.reduce((total, mark) => total + Number(mark[maximumKey] || 0), 0);
    if (maximum === 0) return null;
    const score = marks.reduce((total, mark) => total + Number(mark[key] || 0), 0);
    return `${((score / maximum) * 100).toFixed(1)}%`;
  };

  res.json({
    obe_model: marks.length > 0 ? 'Outcome Based Education' : null,
    assessment_count: marks.length,
    attainment: {
      k3: attainment('k3_score', 'max_k3'),
      k5: attainment('k5_score', 'max_k5'),
      k6: attainment('k6_score', 'max_k6')
    }
  });
}

module.exports = {
  getNaacCompliance,
  getNbaCompliance
};
