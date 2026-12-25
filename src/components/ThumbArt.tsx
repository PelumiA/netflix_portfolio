import type { IconType } from 'react-icons';
import type { ThumbArt as Art } from '../content/types';
import { channel } from '../content/channel';
import './ThumbArt.css';

const MOSAIC_TILES = 60;
// Pattern-lock path: indexes into a 3x3 grid, row by row.
const LOCK_PATH = [0, 1, 4, 3, 6, 7, 8];
const lockPoint = (i: number) => `${(i % 3) * 40 + 10},${Math.floor(i / 3) * 40 + 10}`;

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
