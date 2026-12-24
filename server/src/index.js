import 'dotenv/config';
import app from './app.js';

if (!process.env.JWT_SECRET || !process.env.DATABASE_URL) {
  console.error('Missing JWT_SECRET or DATABASE_URL. Copy .env.example to server/.env first.');
  process.exit(1);
}
const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Sweety API listening on http://localhost:${port}`));
