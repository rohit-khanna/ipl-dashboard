import React, { useState } from 'react';
import { Link, useHistory, useLocation } from 'react-router-dom';
import { PlayerLink, ResultMark, TeamBadge, usePageTitle } from '../common';
import TeamNav from '../teamInfo/TeamNav';
import { getTeamCode, getTeamStyle } from '../../teams';
import {
    countResults, formatDate, formatDay, getChampions, getCurrentTeams, getOpponent, getResult, getResultText, getSeasons, getStageLabel, getTeamMatches, getYear, RESULT_LABELS,
} from '../../utils';
import './MatchList.scss';

export default function MatchList({ data, team }) {
    const { id, name } = team;
    const history = useHistory();
    const [selectedId, setSelectedId] = useState(null);
    const params = new URLSearchParams(useLocation().search);

    const allMatches = getTeamMatches(data.matches, name);
    const opponents = data.teams.filter((other) => other.id !== id && getTeamMatches(allMatches, other.name).length);
    const opponent = opponents.find((other) => String(other.id) === params.get('opponent'));
    const teamMatches = opponent ? getTeamMatches(allMatches, opponent.name) : allMatches;

    const seasons = getSeasons(teamMatches);
    const requestedYear = Number(params.get('year'));
    const isAllSeasons = params.get('year') === 'all';
    const latestSeason = seasons[seasons.length - 1];
    const season = seasons.includes(requestedYear) ? requestedYear : latestSeason;
    const year = isAllSeasons ? 'all' : season;
    const previous = !isAllSeasons && seasons[seasons.indexOf(year) - 1];
    const next = !isAllSeasons && seasons[seasons.indexOf(year) + 1];

    const seasonMatches = teamMatches.filter((match) => isAllSeasons || getYear(match) === year);
    const counts = countResults(seasonMatches, name);
    const filter = counts[params.get('result')] ? params.get('result') : 'all';
    const filters = { all: `All ${seasonMatches.length}`, W: `Won ${counts.W}`, L: `Lost ${counts.L}` };
    if (counts.N) {
        filters.N = `${RESULT_LABELS.N} ${counts.N}`;
    }
    const rows = seasonMatches
        .filter((match) => filter === 'all' || getResult(match, name) === filter)
        .reverse();

    const period = isAllSeasons ? 'all seasons' : year;
    const against = opponent ? ` against ${opponent.name}` : '';
    const versus = opponent ? ` v ${getTeamCode(opponent.name)}` : '';
    usePageTitle(`${getTeamCode(name)}${versus} ${period}`);

    const getTeamPath = (teamName) => `/team/${data.teams.find((other) => other.name === teamName).id}`;
    const getPath = (view) => {
        const query = new URLSearchParams({ year, ...(opponent && { opponent: opponent.id }), ...view });
        return `/team/${id}/matches?${query}`;
    };
    const changeOpponent = ({ target }) =>
        history.push(target.value
            ? getPath({ year: 'all', opponent: target.value })
            : `/team/${id}/matches?year=${year}`);
    const changeFilter = (result) => history.replace(getPath(result === 'all' ? {} : { result }));

    // Highlight the match in the table. Show all results first if the filter hides it.
    const selectMatch = (matchId) => {
        if (filter !== 'all' && !rows.some((match) => match.id === matchId)) {
            changeFilter('all');
        }
        setSelectedId(matchId);
        setTimeout(() => document.getElementById(`match-${matchId}`).scrollIntoView({ block: 'nearest' }));
    };

    return (
        <main className="match-list">
            <div className="container">
                <TeamNav
                    teams={data.teams}
                    currentNames={getCurrentTeams(data.matches, data.meta.defaultYear)}
                    selectedId={id}
                    query={`year=${year}`}
                />
            </div>

            <section className="team-band team-colors" style={getTeamStyle(name)}>
                <div className="container">
                    <Link to={`/team/${id}`} className="text-link">{`Back to ${name}`}</Link>
                    <h1 aria-live="polite">
                        <span className="band-team">{name}</span>
                        {` Won ${counts.W} of ${seasonMatches.length}${against} in ${period}`}
                    </h1>
                    {!isAllSeasons && getChampions(data.matches)[year] === name && (
                        <p className="band-note">{`${year} champions`}</p>
                    )}
                    {(previous || next) && (
                        <nav className="season-links" aria-label="Seasons">
                            {previous && <Link to={getPath({ year: previous })} className="text-link">{`Previous: ${previous}`}</Link>}
                            {next && <Link to={getPath({ year: next })} className="text-link">{`Next: ${next}`}</Link>}
                        </nav>
                    )}
                </div>
            </section>

            <div className="container page">
                {!isAllSeasons && !opponent && (
                    <div>
                        <div className="season-strip team-blocks" style={getTeamStyle(name)}>
                            {seasonMatches.map((match) => {
                                const label = `${formatDay(match.date)}, ${getOpponent(match, name)}: ${getResultText(match, name)}`;
                                return (
                                    <button
                                        key={match.id}
                                        type="button"
                                        className={`result-${getResult(match, name)}`}
                                        aria-label={label}
                                        aria-pressed={match.id === selectedId}
                                        title={label}
                                        onClick={() => selectMatch(match.id)}
                                    />
                                );
                            })}
                        </div>
                        <p className="note">The season in order, first match on the left. Filled blocks are wins. Select a block to find the match below.</p>
                    </div>
                )}

                <div className="controls">
                    <label>
                        <span className="muted">Season</span>
                        <select value={year} onChange={({ target }) => history.push(getPath({ year: target.value }))}>
                            <option value="all">All seasons</option>
                            {[...seasons].reverse().map((option) => <option key={option} value={option}>{option}</option>)}
                        </select>
                    </label>
                    <label>
                        <span className="muted">Opponent</span>
                        <select value={opponent ? opponent.id : ''} onChange={changeOpponent}>
                            <option value="">All teams</option>
                            {opponents.map((other) => <option key={other.id} value={other.id}>{other.name}</option>)}
                        </select>
                    </label>
                    <div className="filters" role="group" aria-label="Result">
                        {Object.entries(filters).map(([value, label]) => (
                            <button
                                key={value}
                                type="button"
                                aria-pressed={filter === value}
                                onClick={() => changeFilter(value)}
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
                            <tr key={match.id} id={`match-${match.id}`} className={match.id === selectedId ? 'selected' : ''}>
                                <td className="date muted">{isAllSeasons ? formatDate(match.date) : formatDay(match.date)}</td>
                                <td className="result"><ResultMark result={getResult(match, name)} /></td>
                                <th scope="row" className="opponent">
                                    <Link to={getTeamPath(getOpponent(match, name))} className="team-cell quiet-link">
                                        <TeamBadge name={getOpponent(match, name)} />
                                        <span>{getOpponent(match, name)}</span>
                                    </Link>
                                </th>
                                <td className="margin">
                                    {getResultText(match, name)}
                                    {getStageLabel(match) && <span className="stage-tag">{getStageLabel(match)}</span>}
                                </td>
                                <td className="city">{match.city}</td>
                                <td className="player"><PlayerLink name={match.playerOfMatch} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </main>
    );
}
