import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { collections } from './collections';
import './Header.css';

const linkClass = ({ isActive }) => `site-nav__link${isActive ? ' is-active' : ''}`;

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const headerRef = useRef(null);
  const dropRef = useRef(null);
  const triggerRef = useRef(null);
  const { pathname } = useLocation();

  const isDynastyActive = collections.some((g) => g.links.some((l) => l.to === pathname));

  function closeAll() {
    setDropOpen(false);
    setMobileOpen(false);
  }

  // Close on outside click or Escape
  useEffect(() => {
    function handleClick(e) {
      if (!dropRef.current?.contains(e.target)) setDropOpen(false);
      if (!headerRef.current?.contains(e.target)) setMobileOpen(false);
    }
    function handleKey(e) {
      if (e.key !== 'Escape') return;
      if (dropRef.current?.contains(document.activeElement)) triggerRef.current?.focus();
      closeAll();
    }
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  // Close everything on route change
  useEffect(closeAll, [pathname]);

  return (
    <header className="site-header" ref={headerRef}>
      <div className="site-header__inner">
        <Link to="/" className="brand" onClick={closeAll}>
          <img src="/images/uploads/2019/12/vima3.jpg" alt="" className="brand__coin" />
          <span className="brand__text">
            <span className="brand__name">Nupam's Indian Coins</span>
            <span className="brand__tag">A Cabinet of Indian Coinage</span>
          </span>
        </Link>

        <button
          type="button"
          className={`nav-toggle${mobileOpen ? ' is-open' : ''}`}
          aria-expanded={mobileOpen}
          aria-controls="primary-nav"
          onClick={() => setMobileOpen((v) => !v)}
        >
          <span className="nav-toggle__bar" />
          <span className="visually-hidden">Menu</span>
        </button>

        <nav id="primary-nav" className={`site-nav${mobileOpen ? ' is-open' : ''}`} aria-label="Primary">
          <NavLink to="/" end className={linkClass} onClick={closeAll}>Home</NavLink>

          <div className="nav-dropdown" ref={dropRef}>
            <button
              type="button"
              ref={triggerRef}
              className={`site-nav__link nav-dropdown__trigger${isDynastyActive ? ' is-active' : ''}`}
              onClick={() => setDropOpen((v) => !v)}
              aria-expanded={dropOpen}
              aria-controls="dynasties-menu"
            >
              Dynasties
              <svg className={`nav-dropdown__arrow${dropOpen ? ' is-open' : ''}`} viewBox="0 0 12 8" aria-hidden="true">
                <path d="M1.5 1.5 6 6l4.5-4.5" />
              </svg>
            </button>

            <div id="dynasties-menu" className={`nav-dropdown__menu${dropOpen ? ' is-open' : ''}`}>
              {collections.map((group) => (
                <div className="nav-dropdown__group" key={group.title}>
                  <p className="nav-dropdown__title">{group.title}</p>
                  {group.links.map((l) => (
                    <NavLink
                      key={l.to}
                      to={l.to}
                      onClick={closeAll}
                      className={({ isActive }) => `nav-dropdown__item${isActive ? ' is-active' : ''}`}
                    >
                      {l.label}
                    </NavLink>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <NavLink to="/about-the-author" className={linkClass} onClick={closeAll}>About the Author</NavLink>
        </nav>
      </div>
    </header>
  );
}
