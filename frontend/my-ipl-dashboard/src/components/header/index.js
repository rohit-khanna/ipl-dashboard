import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { Link, useHistory, useLocation } from 'react-router-dom';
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
                <Link to="/medals" className="text-link">Medal wall</Link>
                {data && (
                    <span className="data-range">
                        {`${data.matches.length.toLocaleString('en')} matches, ${data.meta.years[0]} to ${formatDate(data.meta.latestDate)}`}
                    </span>
                )}
            </div>
        </header>
    );
}
