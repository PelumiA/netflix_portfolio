import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MdCloud, MdSkipNext } from 'react-icons/md';
import { track } from '../lib/analytics';
import './Intro.css';

const SEEN_KEY = 'intro-seen';
const COLS = 4;
const ROWS = 3;
const ROGUE = 6;
// Never trap a visitor behind the overlay, even if the animation doesn't finish.
const FAILSAFE_MS = 4000;

// Where each cloud drifts in from: [x vw, y vh, rotation].
const SCATTER = [
  [-46, -30, -40], [-12, -52, 25], [18, -48, -20], [48, -26, 35],
  [-52, 6, 30], [-24, 38, -30], [30, 34, 160], [50, 8, -25],
  [-40, 42, 20], [-6, 54, -35], [16, 50, 30], [44, 40, -20],
];

/** Plays when a session starts on Home. `/?intro` always replays it. */
function shouldPlay() {
  if (window.location.pathname !== '/' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const params = new URLSearchParams(window.location.search);
  if (params.has('intro')) return true;
  if (params.has('q')) return false;
  try {
    return !sessionStorage.getItem(SEEN_KEY);
  } catch {
    return false;
  }
}

/** Unruly clouds fall in line, become the play mark, and the screen shrinks into the top bar logo. */
export default function Intro() {
  const [playing, setPlaying] = useState(shouldPlay);
  const ref = useRef<HTMLDivElement>(null);

  const finish = useCallback(() => {
    setPlaying(false);
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* ignore */
    }
  }, []);

  const skip = useCallback(() => {
    track('skip_intro');
    finish();
  }, [finish]);

  // Aim the closing shrink at the real logo, wherever the layout put it.
  useLayoutEffect(() => {
    const logo = document.querySelector('.topbar .logo__mark rect')?.getBoundingClientRect();
    if (!playing || !ref.current || !logo) return;
    const { clientWidth: w, clientHeight: h } = ref.current;
    const vars = {
      '--top': `${logo.top}px`,
      '--right': `${w - logo.right}px`,
      '--bottom': `${h - logo.bottom}px`,
      '--left': `${logo.left}px`,
      '--dx': `${logo.left + logo.width / 2 - w / 2}px`,
      '--dy': `${logo.top + logo.height / 2 - h / 2}px`,
      '--logo': `${logo.width}`,
    };
    for (const [name, value] of Object.entries(vars)) ref.current.style.setProperty(name, value);
  }, [playing]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(finish, FAILSAFE_MS);
    window.addEventListener('keydown', skip);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('keydown', skip);
    };
  }, [playing, finish, skip]);

  if (!playing) return null;

  return (
    <div ref={ref} className="intro" onClick={skip} onAnimationEnd={(e) => e.target === e.currentTarget && finish()}>
      <div className="intro__clouds" aria-hidden="true">
        {SCATTER.map(([x, y, r], i) => (
          <MdCloud
            key={i}
            className={i === ROGUE ? 'intro__rogue' : undefined}
            style={
              {
                '--x': `${x}vw`,
                '--y': `${y}vh`,
                '--r': `${r}deg`,
                '--cx': `${((COLS - 1) / 2 - (i % COLS)) * 100}%`,
                '--cy': `${((ROWS - 1) / 2 - Math.floor(i / COLS)) * 100}%`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <svg className="intro__mark" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M12 9.5v13l11-6.5z" />
      </svg>
      <button className="intro__skip">
        Skip intro <MdSkipNext />
      </button>
    </div>
  );
}
