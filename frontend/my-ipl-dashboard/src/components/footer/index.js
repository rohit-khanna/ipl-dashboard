import React from 'react';
import './Footer.scss';

export default function Footer() {
    return (
        <footer className="site-footer">
            <div className="container">
                Match data from <a href="https://cricsheet.org">Cricsheet</a>, available under
                the <a href="http://opendatacommons.org/licenses/by/1.0/">Open Data Commons Attribution License</a>.
                Modified for this site.
            </div>
        </footer>
    );
}
