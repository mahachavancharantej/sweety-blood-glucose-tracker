import { Router } from 'express';
import { pool } from '../db.js';
import { requireAuth } from '../auth.js';
import { isValidDate, todayString, getReportRanges } from '../lib/dates.js';
import { buildReport } from '../lib/report.js';

const router = Router();
router.use(requireAuth);

// GET /api/reports?date=YYYY-MM-DD  -> daily, month-to-date and previous-month reports
router.get('/', async (req, res, next) => {
  try {
    const date = req.query.date || todayString();
    if (!isValidDate(date)) return res.status(400).json({ error: 'Please choose a valid date.' });
    if (date > todayString()) return res.status(400).json({ error: 'Date cannot be in the future.' });

    const { previousMonth } = getReportRanges(date);
    const { rows } = await pool.query(
      `SELECT id, reading_date::text AS reading_date, slot, value
       FROM readings WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3`,
      [req.userId, previousMonth.from, date]
    );
    res.json(buildReport(rows, date));
  } catch (e) {
    next(e);
  }
});

export default router;
