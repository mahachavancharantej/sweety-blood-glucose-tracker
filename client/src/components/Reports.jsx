import { formatRange, slotLabel } from '../constants.js';

function Stats({ title, data, children }) {
  return (
    <section className="card">
      <h3>{title}</h3>
      <p className="muted small">{formatRange(data.range)}</p>
      {data.count === 0 ? (
        <p className="empty">No readings for this period yet. Add one above and it will show up here.</p>
      ) : (
        <>
          <dl className="stats">
            <div><dt>Highest</dt><dd>{data.highest}</dd></div>
            <div><dt>Lowest</dt><dd>{data.lowest}</dd></div>
            <div><dt>Average</dt><dd>{data.average.toFixed(1)}</dd></div>
            <div><dt>Readings</dt><dd>{data.count}</dd></div>
          </dl>
          {children}
        </>
      )}
    </section>
  );
}

export default function Reports({ report }) {
  if (!report) return null;
  return (
    <div className="stack">
      <Stats title="Daily" data={report.daily}>
        <ul className="list">
          {report.daily.readings.map((r) => (
            <li key={r.id}><span>{slotLabel(r.slot)}</span><strong>{r.value} mg/dl</strong></li>
          ))}
        </ul>
      </Stats>
      <Stats title="Month to date" data={report.monthToDate} />
      <Stats title="Previous month" data={report.previousMonth} />
    </div>
  );
}
