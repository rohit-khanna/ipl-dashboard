import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { formatDate } from '../../utils';
import './Header.scss';

export default function Header({ data }) {
    const { pathname } = useLocation();

    useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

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
