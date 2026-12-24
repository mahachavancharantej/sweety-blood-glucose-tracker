import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { slotLabel, todayString } from '../constants.js';
import ReadingForm from './ReadingForm.jsx';
import Reports from './Reports.jsx';

export default function Dashboard({ user, onLogout }) {
  const [date, setDate] = useState(todayString());
  const [readings, setReadings] = useState([]);
  const [report, setReport] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const [list, rep] = await Promise.all([api.listReadings(date), api.report(date)]);
      setReadings(list.readings);
      setReport(rep);
    } catch (err) {
      if (err.status === 401) return onLogout();
      setError(err.message);
    }
  }, [date, onLogout]);

  useEffect(() => { load(); }, [load]);

  async function remove(r) {
    if (!window.confirm(`Delete the ${slotLabel(r.slot)} reading (${r.value} mg/dl)?`)) return;
    try {
      await api.deleteReading(r.id);
      if (editing?.id === r.id) setEditing(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="app">
      <header className="top">
        <h1 className="brand">Sweety</h1>
        <div className="row">
          <span className="muted">{user.name}</span>
          <button onClick={onLogout}>Log out</button>
        </div>
      </header>

      <label className="datepick">Date
        <input type="date" value={date} max={todayString()} onChange={(e) => { setDate(e.target.value); setEditing(null); }} />
      </label>

      {error && <p role="alert" className="error">{error}</p>}

      <div className="grid">
        <div className="stack">
          <ReadingForm key={editing?.id ?? `new-${date}`} date={date} editing={editing}
            onSaved={() => { setEditing(null); load(); }} onCancel={() => setEditing(null)} />

          <section className="card">
            <h2>Readings for this day</h2>
            {readings.length === 0 ? (
              <p className="empty">Nothing logged for this date yet.</p>
            ) : (
              <ul className="list">
                {readings.map((r) => (
                  <li key={r.id}>
                    <span>{slotLabel(r.slot)}</span>
                    <strong>{r.value} mg/dl</strong>
                    <span className="row">
                      <button onClick={() => setEditing(r)}>Edit</button>
                      <button className="danger" onClick={() => remove(r)}>Delete</button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
        <Reports report={report} />
      </div>
    </main>
  );
}
