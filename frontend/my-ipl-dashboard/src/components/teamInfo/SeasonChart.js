import React from 'react';
import { Link } from 'react-router-dom';
import { getTeamStyle } from '../../teams';
import { countResults, getSeasons, getYear, RESULT_LABELS } from '../../utils';

const getTitle = (seasons) => {
    const first = seasons[0];
    const last = seasons[seasons.length - 1];
    return first === last ? `Every match in ${first}` : `Every match, ${first} to ${last}`;
};

export default function SeasonChart({ teamId, name, teamMatches }) {
    const seasons = getSeasons(teamMatches);

    return (
        <section className="season-chart team-blocks" style={getTeamStyle(name)}>
            <div className="section-heading">
                <h2>{getTitle(seasons)}</h2>
                <span className="chart-key muted">
                    {Object.entries(RESULT_LABELS).map(([result, label]) => (
                        <span key={result}><i className={`block result-${result}`} />{label}</span>
                    ))}
                </span>
            </div>
            <div className="seasons">
                {seasons.map((year) => {
                    const counts = countResults(teamMatches.filter((match) => getYear(match) === year), name);
                    const summary = `${year}: won ${counts.W} of ${counts.W + counts.L + counts.N}`;
                    return (
                        <Link
                            key={year}
                            to={`/team/${teamId}/matches?year=${year}`}
                            className="season"
                            aria-label={summary}
                            title={summary}
                        >
                            {['N', 'L', 'W'].map((result) => Array.from({ length: counts[result] }, (_, i) => (
                                <i key={`${result}${i}`} className={`block result-${result}`} />
                            )))}
                            <span className="wins">{counts.W}</span>
                            <span className="year"><span>{String(year).slice(0, 2)}</span>{String(year).slice(2)}</span>
                        </Link>
                    );
                })}
            </div>
            <p className="note">One block is one match. The number is wins that season.</p>
        </section>
    );
}
