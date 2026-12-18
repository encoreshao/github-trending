import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadLatestCSV, transformCSVData } from '../utils/csvLoader';
import { formatNumber } from '../utils/formatNumber';
import ThemeToggle from '../components/ThemeToggle';
import './PosterPage.css';

const POSTER_SIZE = 10;

const formatPosterDate = (isoDate) =>
  new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

const rankLabel = (i) => String(i + 1).padStart(2, '0');

const PosterPage = () => {
  const [repos, setRepos] = useState([]);
  const [date, setDate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    loadLatestCSV('', 30).then(({ data, date: snapshotDate }) => {
      if (!isMounted) return;
      setRepos(transformCSVData(data).slice(0, POSTER_SIZE));
      setDate(snapshotDate);
      setLoading(false);
    });
    return () => { isMounted = false; };
  }, []);

  if (loading) return <div className="poster-page"><p className="poster-status">Loading today's trending repos…</p></div>;
  if (!repos.length) return <div className="poster-page"><p className="poster-status">No daily snapshot yet — check back soon.</p></div>;

  const [hero, ...rest] = repos;
  const totalStars = repos.reduce((sum, r) => sum + r.stargazers_count, 0);

  return (
    <div className="poster-page">
      <nav className="poster-toolbar">
        <Link to="/">← Back to site</Link>
        <div className="poster-toolbar-actions">
          <ThemeToggle />
          <button type="button" className="poster-print" onClick={() => window.print()}>Print / Save as PDF</button>
        </div>
      </nav>

      <article className="poster" aria-label={`GitHub trending today poster for ${date}`}>
        <header className="poster-masthead">
          <span className="poster-kicker">Daily Edition · github.ranbot.online</span>
          <h1 className="poster-title">Trending<br />Today<span className="poster-dot">.</span></h1>
          <div className="poster-meta">
            <time dateTime={date}>{formatPosterDate(date)}</time>
            <span>Top {repos.length} new repos · ★ {formatNumber(totalStars)} combined</span>
          </div>
        </header>

        <a className="poster-hero" href={hero.html_url} target="_blank" rel="noreferrer">
          <span className="poster-hero-rank">01</span>
          <div className="poster-hero-body">
            <div className="poster-owner">
              <img src={hero.owner.avatar_url} alt="" />
              <span>{hero.owner.login}</span>
            </div>
            <h2 className="poster-hero-name">{hero.name}</h2>
            <p className="poster-hero-desc">{hero.description}</p>
          </div>
          <div className="poster-hero-stats">
            <strong>★ {formatNumber(hero.stargazers_count)}</strong>
            <span>{hero.language || '—'} · {formatNumber(hero.forks_count)} forks</span>
          </div>
        </a>

        <ol className="poster-grid" start={2}>
          {rest.map((repo, i) => (
            <li key={repo.id}>
              <a className="poster-card" href={repo.html_url} target="_blank" rel="noreferrer">
                <div className="poster-card-head">
                  <span className="poster-card-rank">{rankLabel(i + 1)}</span>
                  <span className="poster-card-stars">★ {formatNumber(repo.stargazers_count)}</span>
                </div>
                <h3 className="poster-card-name">
                  <span>{repo.owner.login}/</span>{repo.name}
                </h3>
                <p className="poster-card-desc">{repo.description}</p>
                <span className="poster-card-lang">{repo.language || '—'}</span>
              </a>
            </li>
          ))}
        </ol>

        <footer className="poster-footer">
          <span>New repositories ranked by stars · refreshed every day</span>
          <span>github.ranbot.online</span>
        </footer>
      </article>
    </div>
  );
};

export default PosterPage;
