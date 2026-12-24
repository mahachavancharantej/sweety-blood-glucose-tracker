import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { pool } from './db.js';
import { SLOT_ORDER } from './lib/slots.js';

const EMAIL = 'demo@sweety.app';
const PASSWORD = 'Demo@1234';

const hash = await bcrypt.hash(PASSWORD, 10);
await pool.query('DELETE FROM users WHERE email = $1', [EMAIL]); // re-runnable
const { rows } = await pool.query(
  'INSERT INTO users (name, email, password_hash) VALUES ($1,$2,$3) RETURNING id',
  ['Demo Patient', EMAIL, hash]
);
const userId = rows[0].id;

// Last ~45 days (covers this month and the previous one). Deterministic pseudo-random values.
const base = { morning: 105, after_breakfast: 150, after_lunch: 140, after_dinner: 145 };
let inserted = 0;
for (let i = 0; i < 45; i++) {
  const d = new Date();
  d.setDate(d.getDate() - i);
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const howMany = i % 6 === 5 ? 2 : 4; // some days have fewer readings
  for (const [k, slot] of SLOT_ORDER.slice(0, howMany).entries()) {
    const value = base[slot] + ((i * 7 + k * 13) % 41) - 20;
    await pool.query('INSERT INTO readings (user_id, reading_date, slot, value) VALUES ($1,$2,$3,$4)', [userId, date, slot, value]);
    inserted++;
  }
}
console.log(`Seeded ${EMAIL} / ${PASSWORD} with ${inserted} readings.`);
await pool.end();
