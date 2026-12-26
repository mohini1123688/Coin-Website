import { useEffect, useState } from 'react';
import './ViewerCounter.css';

const NAMESPACE = 'nupam-coins';
const KEY = 'home-page-views';
const DIGIT_COUNT = 6;

// Shared by all mounts, so one page load = one hit
let hitPromise = null;

function hitCounter() {
  if (!hitPromise) {
    hitPromise = fetch(
      `https://abacus.jasoncameron.dev/hit/${NAMESPACE}/${KEY}`
    ).then((res) => {
      if (!res.ok) throw new Error(`Counter returned ${res.status}`);
      return res.json();
    });
  }
  return hitPromise;
}

export default function ViewerCounter() {
  const [count, setCount] = useState(null);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    let cancelled = false;

    hitCounter()
      .then((data) => {
        if (!cancelled) setCount(data.value);
      })
      .catch((err) => {
        console.error('Viewer counter failed:', err);
        hitPromise = null; // allow a retry on next mount
      });

    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (count === null) return;
    // trigger the roll-in animation a beat after mount
    const t = setTimeout(() => setSettled(true), 50);
    return () => clearTimeout(t);
  }, [count]);

  const digits = String(count ?? 0).padStart(DIGIT_COUNT, '0').split('');

  return (
    <div className="viewer-counter" role="img" aria-label={`Visitor count: ${count ?? '...'}`}>
      <span className="viewer-counter__label">Visitors since the site relaunched in 2026</span>
      <div className="viewer-counter__odometer">
        {count === null ? (
          <span className="viewer-counter__loading">· · ·</span>
        ) : (
          digits.map((d, i) => (
            <span className="viewer-counter__cell" key={i}>
              <span
                className={`viewer-counter__reel${settled ? ' is-settled' : ''}`}
                style={{
                  '--digit': d,
                  transitionDelay: `${i * 80}ms`,
                }}
              >
                {Array.from({ length: 10 }, (_, n) => (
                  <span className="viewer-counter__num" key={n}>{n}</span>
                ))}
              </span>
            </span>
          ))
        )}
      </div>
    </div>
  );
}