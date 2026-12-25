import { useEffect, useMemo, useRef, useState } from 'react';
import { FaGithub } from 'react-icons/fa';
import { channel } from '../content/channel';
import { api, type Contributions } from '../lib/api';
import './ContributionGraph.css';

type Day = Contributions['days'][number];

const utc = (date: string) => new Date(`${date}T00:00:00Z`);
const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  utc(date).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
const plural = (n: number) => `${n.toLocaleString('en-US')} contribution${n === 1 ? '' : 's'}`;

/** Place each day in a Sunday-first week column, and total the months for labels and screen readers. */
function layout(days: Day[]) {
  const offset = days.length ? utc(days[0].date).getUTCDay() : 0;
  const cells = days.map((day, i) => ({
    ...day,
    column: Math.floor((i + offset) / 7) + 1,
    row: ((i + offset) % 7) + 1,
  }));
  const months: { key: string; column: number; total: number }[] = [];
  for (const cell of cells) {
    const key = cell.date.slice(0, 7);
    const last = months[months.length - 1];
    if (last?.key === key) last.total += cell.count;
    else months.push({ key, column: cell.column, total: cell.count });
  }
  const weeks = cells.length ? cells[cells.length - 1].column : 0;
  // A month squeezed into fewer than three columns has no room for its label.
  const labels = months.filter((m, i) => (months[i + 1]?.column ?? weeks + 1) - m.column >= 3);
  return { cells, months, labels, weeks };
}

/** Live GitHub activity, private repos included. Hides itself when the API is unavailable. */
export default function ContributionGraph() {
  const [data, setData] = useState<Contributions | null>(null);
  const [active, setActive] = useState<Day | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    api
      .contributions()
      .then((r) => live && setData(r))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  // On narrow screens the graph scrolls, so start at the most recent weeks.
  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, [data]);

  const graph = useMemo(() => layout(data?.days ?? []), [data]);
  if (!data?.days.length) return null;

  return (
    <section className="channel__shelf contrib">
      <h2>
        <a href={channel.github} target="_blank" rel="noreferrer">
          <FaGithub aria-hidden="true" /> {plural(data.total)} in the last year
        </a>
      </h2>

      <div className="contrib__scroll" ref={scroller} tabIndex={0} role="group" aria-label="GitHub contribution graph">
        <div
          className="contrib__grid"
          style={{ gridTemplateColumns: `repeat(${graph.weeks}, minmax(10px, 1fr))` }}
          onPointerLeave={() => setActive(null)}
          aria-hidden="true"
        >
          {graph.labels.map((m) => (
            <span key={m.key} className="contrib__month" style={{ gridColumn: `${m.column} / span 3` }}>
              {format(`${m.key}-01`, { month: 'short' })}
            </span>
          ))}
          {graph.cells.map((cell) => (
            <span
              key={cell.date}
              className={`contrib__hit ${active?.date === cell.date ? 'contrib__hit--active' : ''}`}
              style={{ gridColumn: cell.column, gridRow: cell.row + 1 }}
              onPointerEnter={() => setActive(cell)}
              onPointerDown={() => setActive(cell)}
            >
              <i data-level={cell.level} />
            </span>
          ))}
        </div>
        {/* Tables ignore sr-only's 1px height, so a wrapper does the hiding. */}
        <div className="sr-only">
          <table>
            <caption>GitHub contributions by month</caption>
            <tbody>
              {graph.months.map((m) => (
                <tr key={m.key}>
                  <th scope="row">{format(`${m.key}-01`, { month: 'long', year: 'numeric' })}</th>
                  <td>{m.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="contrib__foot muted" aria-hidden="true">
        <span>
          {active
            ? `${active.count ? plural(active.count) : 'No contributions'} on ${format(active.date, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}`
            : 'Public and private work, straight from GitHub'}
        </span>
        <span className="contrib__legend">
          Less
          {[0, 1, 2, 3, 4].map((level) => (
            <i key={level} data-level={level} />
          ))}
          More
        </span>
      </div>
    </section>
  );
}
