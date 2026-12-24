import { useState } from 'react';
import { api } from '../api.js';
import { SLOTS, todayString } from '../constants.js';

export default function ReadingForm({ date, editing, onSaved, onCancel }) {
  const [slot, setSlot] = useState(editing?.slot ?? 'morning');
  const [value, setValue] = useState(editing?.value ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const body = { date, slot, value };
      if (editing) await api.updateReading(editing.id, body);
      else await api.createReading(body);
      setValue('');
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card stack" noValidate>
      <h2>{editing ? 'Edit reading' : 'Add a reading'}</h2>
      <label>Time slot
        <select value={slot} onChange={(e) => setSlot(e.target.value)}>
          {SLOTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </label>
      <label>Glucose (mg/dl)
        <input inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} placeholder="e.g. 110" />
      </label>
      {date > todayString() && <p className="error" role="alert">Date cannot be in the future.</p>}
      {error && <p role="alert" className="error">{error}</p>}
      <div className="row">
        <button className="primary" disabled={busy}>{editing ? 'Save changes' : 'Add reading'}</button>
        {editing && <button type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
