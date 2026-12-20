import React, { useState } from 'react';
import { Link, useHistory, useLocation } from 'react-router-dom';
import { ResultMark, TeamBadge } from '../common';
import { getTeamStyle } from '../../teams';
import {
    countResults, formatDay, getOpponent, getResult, getResultText, getSeasons, getTeamMatches, getYear, showValue,
} from '../../utils';
import './MatchList.scss';

export default function MatchList({ data, team }) {
    const { id, name } = team;
    const { search } = useLocation();
    const history = useHistory();
    const [filter, setFilter] = useState('all');

    const teamMatches = getTeamMatches(data.matches, name);
    const seasons = getSeasons(teamMatches).reverse();
    const requestedYear = Number(new URLSearchParams(search).get('year'));
    const year = seasons.includes(requestedYear) ? requestedYear : seasons[0];

    const seasonMatches = teamMatches.filter((match) => getYear(match) === year);
    const counts = countResults(seasonMatches, name);
    const filters = { all: `All ${seasonMatches.length}`, W: `Won ${counts.W}`, L: `Lost ${counts.L}` };
    const rows = seasonMatches
        .filter((match) => filter === 'all' || getResult(match, name) === filter)
        .reverse();

    const changeYear = (event) => {
        setFilter('all');
        history.push(`/team/${id}/matches?year=${event.target.value}`);
    };

    return (
        <main className="match-list">
            <section className="team-band team-colors" style={getTeamStyle(name)}>
                <div className="container">
                    <Link to={`/team/${id}`} className="text-link">{`Back to ${name}`}</Link>
                    <h1>{`Won ${counts.W} of ${seasonMatches.length} in ${year}`}</h1>
                </div>
            </section>

            <div className="container page">
                <div>
                    <div className="season-strip team-blocks" style={getTeamStyle(name)} aria-hidden="true">
                        {seasonMatches.map((match) => (
                            <span
                                key={match.id}
                                className={`result-${getResult(match, name)}`}
                                title={`${formatDay(match.date)}, ${getOpponent(match, name)}: ${getResultText(match, name)}`}
                            />
                        ))}
                    </div>
                    <p className="note">The season in order, first match on the left. Filled blocks are wins.</p>
                </div>

                <div className="controls">
                    <label>
                        <span className="muted">Season</span>
                        <select value={year} onChange={changeYear}>
                            {seasons.map((season) => <option key={season} value={season}>{season}</option>)}
                        </select>
                    </label>
                    <div className="filters" role="group" aria-label="Result">
                        {Object.entries(filters).map(([value, label]) => (
                            <button
                                key={value}
                                type="button"
                                aria-pressed={filter === value}
                                onClick={() => setFilter(value)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                <table className="data-table">
                    <thead>
                        <tr>
                            <th scope="col">Date</th>
                            <th scope="col">Result</th>
                            <th scope="col">Opponent</th>
                            <th scope="col">Margin</th>
                            <th scope="col">City</th>
                            <th scope="col">Player of the match</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((match) => (
                            <tr key={match.id}>
                                <td className="date muted">{formatDay(match.date)}</td>
                                <td className="result"><ResultMark result={getResult(match, name)} /></td>
                                <th scope="row" className="opponent">
                                    <span className="team-cell">
                                        <TeamBadge name={getOpponent(match, name)} />
                                        <span>{getOpponent(match, name)}</span>
                                    </span>
                                </th>
                                <td className="margin">{getResultText(match, name)}</td>
                                <td className="city">{match.city}</td>
                                <td className="player">{showValue(match.playerOfMatch)}</td>
                            </tr>
                        ))}
                        {!rows.length && <tr><td colSpan="6">No matches to show</td></tr>}
                    </tbody>
                </table>
            </div>
        </main>
    );
}
