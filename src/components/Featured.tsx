import { Link } from 'react-router-dom';
import { MdPlayArrow } from 'react-icons/md';
import Thumbnail from './Thumbnail';
import SubscribeButton from './SubscribeButton';
import type { Video } from '../content/types';
import { track } from '../lib/analytics';
import './Featured.css';

/** The masthead at the top of Home: one video, shown big. */
export default function Featured({ video }: { video: Video }) {
  const to = `/watch/${video.slug}`;
  const open = () => track('video_open', { slug: video.slug, kind: video.kind, from: 'featured' });
  return (
    <section className="featured" style={{ '--h': video.hue } as React.CSSProperties} aria-label="Featured video">
      <Link to={to} className="featured__thumb" onClick={open} aria-label={video.title}>
        <Thumbnail
          slug={video.slug}
          hue={video.hue}
          icon={video.icon}
          text={video.thumbText}
          badge={video.durationLabel}
          image={video.thumbnail}
          media={video.media}
          art={video.art}
          preview
        />
      </Link>
      <div className="featured__info">
        <p className="featured__hello">Hi, I’m Pelumi. This is what I’m building now.</p>
        <h1 className="featured__title">
          <Link to={to} onClick={open}>
            {video.title}
          </Link>
        </h1>
        {video.chapters && (
          <ol className="featured__chapters">
            {video.chapters.map((c) => (
              <li key={c.label}>{c.label}</li>
            ))}
          </ol>
        )}
        <div className="featured__actions">
          <Link to={to} className="pill pill--accent" onClick={open}>
            <MdPlayArrow /> Watch
          </Link>
          <SubscribeButton source="featured" />
        </div>
      </div>
    </section>
  );
}
