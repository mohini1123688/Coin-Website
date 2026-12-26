import { Link } from 'react-router-dom';
import { collections } from './collections';
import './Footer.css';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <img src="/images/uploads/2019/12/vima3.jpg" alt="" className="site-footer__coin" />
          <div>
            <p className="site-footer__name">Nupam's Indian Coins</p>
            <p className="site-footer__blurb">
              A personal collection of Indian coins and the rich history of the subcontinent.
            </p>
            <p className="site-footer__links">
              <Link to="/about-the-author">About the Author</Link>
              <a href="mailto:nupam@msn.com">Get in touch</a>
            </p>
          </div>
        </div>

        <nav className="site-footer__nav" aria-label="The Collection">
          {collections.map((group) => (
            <div key={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map((l) => (
                  <li key={l.to}><Link to={l.to}>{l.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <p className="site-footer__base">
          © {year} Nupam Mahajan. All coins photographed from the author's collection.
        </p>
      </div>
    </footer>
  );
}
