import type { IconType } from 'react-icons';
import type { ThumbArt as Art } from '../content/types';
import { channel } from '../content/channel';
import './ThumbArt.css';

const MOSAIC_TILES = 60;
// Pattern-lock path: indexes into a 3x3 grid, row by row.
const LOCK_PATH = [0, 1, 4, 3, 6, 7, 8];
const lockPoint = (i: number) => `${(i % 3) * 40 + 10},${Math.floor(i / 3) * 40 + 10}`;

// Decorative race: runs (even bars) alternate with stations (odd bars).
const SPLITS = [38, 62, 40, 78, 41, 88, 43, 70, 44, 56, 46, 64, 47, 82, 50, 96];

const QR_SIZE = 15;
/** Looks like a QR code, but isn't one: three finder corners and deterministic noise. */
function qrCell(i: number) {
  const x = i % QR_SIZE;
  const y = Math.floor(i / QR_SIZE);
  for (const [fx, fy] of [[0, 0], [QR_SIZE - 5, 0], [0, QR_SIZE - 5]]) {
    const dx = x - fx;
    const dy = y - fy;
    if (dx >= -1 && dx <= 5 && dy >= -1 && dy <= 5) {
      const ring = Math.max(Math.abs(dx - 2), Math.abs(dy - 2));
      return ring === 2 || ring === 0;
    }
  }
  return (x * 7 + y * 13 + x * y * 3) % 5 < 2;
}

/** Themed scenes for generated thumbnails, so each video looks like what it's about. */
export default function ThumbArt({ art, icon: Icon, text }: { art: Art; icon: IconType; text: string }) {
  switch (art.style) {
    case 'photo':
      return (
        <div className="art art--photo">
          <Icon className="art__logo" />
          <span className="thumb__text">{text}</span>
          <img className="art__cutout" src={channel.cutout} alt="" loading="lazy" />
        </div>
      );
    case 'stat':
      return (
        <div className="art art--stat">
          <span className="art__value">{art.value}</span>
          <span className="art__label">{art.label}</span>
          <Icon className="art__corner" />
        </div>
      );
    case 'badge':
      return (
        <div className="art art--badge">
          <span className="art__seal">
            <Icon />
          </span>
          <span className="art__badge-text">
            <small>Certified</small>
            {text}
          </span>
        </div>
      );
    case 'terminal':
      return (
        <div className="art art--terminal">
          <div className="art__window">
            {art.lines.map((line) => (
              <code key={line} className={line.startsWith('$') ? 'art__prompt' : undefined}>
                {line}
              </code>
            ))}
          </div>
        </div>
      );
    case 'chat':
      return (
        <div className="art art--chat">
          {art.messages.map((message) => (
            <span key={message} className="art__bubble">
              {message}
            </span>
          ))}
          <Icon className="art__corner" />
        </div>
      );
    case 'steps':
      return (
        <div className="art art--steps">
          <span className="thumb__text">{text}</span>
          <div className="art__steps">
            {art.steps.map((step) => (
              <span key={step}>{step}</span>
            ))}
          </div>
        </div>
      );
    case 'mosaic':
      return (
        <div className={`art art--mosaic ${art.round ? 'art--cells' : ''}`}>
          <div className="art__tiles">
            {Array.from({ length: MOSAIC_TILES }, (_, i) => (
              <i key={i} style={{ '--t': (i * 47) % 100 } as React.CSSProperties} />
            ))}
          </div>
          <span className="art__stamp">{text}</span>
        </div>
      );
    case 'uptime':
      return (
        <div className="art art--uptime">
          <span className="thumb__text">{text}</span>
          <div className="art__bars">
            {Array.from({ length: 30 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
        </div>
      );
    case 'lock':
      return (
        <div className="art art--lock">
          <span className="thumb__text">{text}</span>
          <svg className="art__pattern" viewBox="0 0 100 100">
            <polyline points={LOCK_PATH.map(lockPoint).join(' ')} pathLength={1} />
            {Array.from({ length: 9 }, (_, i) => {
              const [cx, cy] = lockPoint(i).split(',');
              return <circle key={i} cx={cx} cy={cy} r={LOCK_PATH.includes(i) ? 7 : 4} />;
            })}
          </svg>
        </div>
      );
    case 'room':
      return (
        <div className="art art--room">
          <svg className="art__room" viewBox="0 0 100 68">
            <path className="art__floor" d="M50 66 96 43 50 20 4 43z" />
            <path className="art__wall" d="M4 43 50 20V2L4 25z" />
            <path className="art__wall art__wall--side" d="M50 20 96 43V25L50 2z" />
            <path className="art__divider" d="M27 54.5 50 43V25L27 36.5zM61 37.5l12-6v-18L61 19.5z" />
            <path className="art__route" d="M34 60 55 50 66 43 80 41" pathLength={1} />
            <circle cx="34" cy="60" r="2.4" />
            <circle cx="55" cy="50" r="2.4" />
            <circle cx="80" cy="41" r="2.4" />
          </svg>
          <span className="thumb__text">{text}</span>
        </div>
      );
    case 'splits':
      return (
        <div className="art art--splits">
          <span className="thumb__text">{text}</span>
          <div className="art__splits">
            {SPLITS.map((height, i) => (
              <i key={i} style={{ height: `${height}%` }} />
            ))}
          </div>
          <Icon className="art__corner" />
        </div>
      );
    case 'qr':
      return (
        <div className="art art--qr">
          <span className="thumb__text">{text}</span>
          <div className="art__sticker">
            {Array.from({ length: QR_SIZE * QR_SIZE }, (_, i) => (
              <i key={i} className={qrCell(i) ? 'on' : undefined} />
            ))}
          </div>
        </div>
      );
    case 'pong':
      return (
        <div className="art art--pong">
          <span className="art__score">4 2</span>
          <i className="art__paddle" />
          <i className="art__ball" />
          <i className="art__paddle art__paddle--right" />
        </div>
      );
  }
}
