import { Router } from 'express';
import { pool } from '../db.js';
import { requireAuth } from '../auth.js';
import { validateReading } from '../lib/validate.js';
import { isValidDate } from '../lib/dates.js';
import { SLOTS } from '../lib/slots.js';

const router = Router();
router.use(requireAuth);

const COLUMNS = 'id, reading_date::text AS reading_date, slot, value';
const SLOT_SORT = `CASE slot WHEN 'morning' THEN 1 WHEN 'after_breakfast' THEN 2 WHEN 'after_lunch' THEN 3 ELSE 4 END`;

async function readingsOnDate(userId, date) {
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM readings WHERE user_id = $1 AND reading_date = $2`,
    [userId, date]
  );
  return rows;
}

// GET /api/readings?date=YYYY-MM-DD   or   ?page=1&limit=20
router.get('/', async (req, res, next) => {
  try {
    const { date } = req.query;
    if (date) {
      if (!isValidDate(date)) return res.status(400).json({ error: 'Please choose a valid date.' });
      const { rows } = await pool.query(
        `SELECT ${COLUMNS} FROM readings WHERE user_id = $1 AND reading_date = $2 ORDER BY ${SLOT_SORT}`,
        [req.userId, date]
      );
      return res.json({ readings: rows });
    }
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const [list, total] = await Promise.all([
      pool.query(
        `SELECT ${COLUMNS} FROM readings WHERE user_id = $1
         ORDER BY reading_date DESC, ${SLOT_SORT} LIMIT $2 OFFSET $3`,
        [req.userId, limit, (page - 1) * limit]
      ),
      pool.query('SELECT count(*)::int AS n FROM readings WHERE user_id = $1', [req.userId]),
    ]);
    res.json({ readings: list.rows, page, limit, total: total.rows[0].n });
  } catch (e) {
    next(e);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { date, slot, value } = req.body;
    const existing = await readingsOnDate(req.userId, date);
    const error = validateReading({ date, slot, value }, { existing });
    if (error) return res.status(400).json({ error: error.message, field: error.field });

    const { rows } = await pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value) VALUES ($1,$2,$3,$4) RETURNING ${COLUMNS}`,
      [req.userId, date, slot, Number(value)]
    );
    res.status(201).json({ reading: rows[0] });
  } catch (e) {
    // Two requests racing past the validation: the DB unique constraint is the safety net.
    if (e.code === '23505') {
      return res.status(400).json({ error: `You already have an ${SLOTS[req.body.slot]} reading for this date.`, field: 'slot' });
    }
    next(e);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const owned = await pool.query('SELECT id FROM readings WHERE id = $1 AND user_id = $2', [id, req.userId]);
    if (!owned.rows[0]) return res.status(404).json({ error: 'Reading not found.' });

    const { date, slot, value } = req.body;
    const existing = await readingsOnDate(req.userId, date);
    const error = validateReading({ date, slot, value }, { existing, excludeId: id });
    if (error) return res.status(400).json({ error: error.message, field: error.field });

    const { rows } = await pool.query(
      `UPDATE readings SET reading_date=$1, slot=$2, value=$3 WHERE id=$4 AND user_id=$5 RETURNING ${COLUMNS}`,
      [date, slot, Number(value), id, req.userId]
    );
    res.json({ reading: rows[0] });
  } catch (e) {
    if (e.code === '23505') {
      return res.status(400).json({ error: `You already have an ${SLOTS[req.body.slot]} reading for this date.`, field: 'slot' });
    }
    next(e);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM readings WHERE id = $1 AND user_id = $2', [
      Number(req.params.id),
      req.userId,
    ]);
    if (!rowCount) return res.status(404).json({ error: 'Reading not found.' });
    res.status(204).end();
  } catch (e) {
    next(e);
  }
});

export default router;
