import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { Link, NavLink, useHistory, useLocation } from 'react-router-dom';
import { formatDate } from '../../utils';
import './Header.scss';

export default function Header({ data }) {
    const { pathname } = useLocation();
    const history = useHistory();
    const isFirstPage = useRef(true);
    const positions = useRef({});

    // The browser restores scroll before React draws the page, so we do it here.
    useEffect(() => { window.history.scrollRestoration = 'manual'; }, []);

    // On a new page, go to the top, or to the last position after Back.
    // Move focus to the heading so screen readers announce the page.
    useLayoutEffect(() => {
        if (!isFirstPage.current) {
            window.scrollTo(0, (history.action === 'POP' && positions.current[pathname]) || 0);
            const heading = document.querySelector('h1');
            if (heading) {
                heading.tabIndex = -1;
                heading.focus({ preventScroll: true });
            }
        }
        isFirstPage.current = false;

        const savePosition = () => { positions.current[pathname] = window.scrollY; };
        window.addEventListener('scroll', savePosition);
        return () => window.removeEventListener('scroll', savePosition);
    }, [pathname, history]);

    return (
        <header className="site-header">
            <div className="container">
                <Link to="/" className="site-name">IPL Dashboard</Link>
                <NavLink to="/medals" className="nav-link" activeClassName="current">
                    <svg className="nav-medal" viewBox="0 0 24 24" aria-hidden="true">
                        <path className="ribbon" d="M6 1h5l3 8-4 2zM18 1h-5l-3 8 4 2z" />
                        <circle className="disc" cx="12" cy="15.5" r="6.5" />
                        <circle className="ring" cx="12" cy="15.5" r="3.5" />
                    </svg>
                    Medal wall
                </NavLink>
                {data && (
                    <span className="data-range">
                        {`${data.matches.length.toLocaleString('en')} matches, ${data.meta.years[0]} to ${formatDate(data.meta.latestDate)}`}
                    </span>
                )}
            </div>
        </header>
    );
}
