import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getTeamStyle } from '../../teams';
import { countResults, getSeasons, getYear, RESULT_LABELS } from '../../utils';

const getTitle = (seasons) => {
    const first = seasons[0];
    const last = seasons[seasons.length - 1];
    return first === last ? `Every match in ${first}` : `Every match, ${first} to ${last}`;
};

const STAR = 'M10 0 12.7 6.6 19.8 7 14.3 11.5 16.1 18.4 10 14.6 3.9 18.4 5.7 11.5 0.2 7 7.3 6.6Z';

function Star() {
    return <svg className="title-star" viewBox="0 0 20 20" aria-hidden="true"><path d={STAR} /></svg>;
}

export default function SeasonChart({ teamId, name, teamMatches, champions }) {
    const seasons = getSeasons(teamMatches);
    const titles = seasons.filter((year) => champions[year] === name);
    const seasonsRef = useRef();

    // On a phone the row scrolls, so show the latest season first.
    useEffect(() => {
        seasonsRef.current.scrollLeft = seasonsRef.current.scrollWidth;
    }, [teamId]);

    return (
        <section className="season-chart team-blocks" style={getTeamStyle(name)}>
            <div className="section-heading">
                <h2>{getTitle(seasons)}</h2>
                <span className="chart-key muted">
                    {Object.entries(RESULT_LABELS).map(([result, label]) => (
                        <span key={result}><i className={`block result-${result}`} />{label}</span>
                    ))}
                    {titles.length > 0 && <span><Star />Title</span>}
                </span>
            </div>
            <div className="seasons" ref={seasonsRef}>
                {seasons.map((year) => {
                    const counts = countResults(teamMatches.filter((match) => getYear(match) === year), name);
                    const isTitle = titles.includes(year);
                    const summary = `${year}: won ${counts.W} of ${counts.W + counts.L + counts.N}${isTitle ? ', champions' : ''}`;
                    return (
                        <Link
                            key={year}
                            to={`/team/${teamId}/matches?year=${year}`}
                            className="season"
                            aria-label={summary}
                            title={summary}
                        >
                            {isTitle && <Star />}
                            {['N', 'L', 'W'].map((result) => Array.from({ length: counts[result] }, (_, i) => (
                                <i key={`${result}${i}`} className={`block result-${result}`} />
                            )))}
                            <span className="wins">{counts.W}</span>
                            <span className="year"><span>{String(year).slice(0, 2)}</span>{String(year).slice(2)}</span>
                        </Link>
                    );
                })}
            </div>
            <p className="note">
                {`One block is one match. The number is wins that season.${titles.length ? ` ${titles.length === 1 ? 'Title' : 'Titles'}: ${titles.join(', ')}.` : ''}`}
            </p>
        </section>
    );
}
