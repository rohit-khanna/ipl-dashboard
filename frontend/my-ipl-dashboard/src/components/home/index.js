import React from 'react';
import { Link, useHistory, useLocation } from 'react-router-dom';
import { PlayerLink, ResultMark, TeamBadge, usePageTitle } from '../common';
import { getTeamStyle } from '../../teams';
import {
    countResults, formatDate, formatDay, getChampions, getCurrentTeams, getMargin, getMatchupPath, getOpponent, getResult, getStageLabel, getTeamMatches,
    getWinRate, getYear,
} from '../../utils';
import './Home.scss';

const isDecided = (match) => match.matchWinner !== 'NA';

function ResultLink({ match, teams }) {
    const name = isDecided(match) ? match.matchWinner : match.team1;
    const opponent = getOpponent(match, name);
    return (
        <Link to={getMatchupPath(teams, name, opponent)} className="quiet-link">
            {isDecided(match)
                ? <><strong>{name}</strong>{` beat ${opponent} ${getMargin(match)}`}</>
                : `${name} v ${opponent}: no result`}
            {match.stage === 'Final' && isDecided(match) && ` to win the ${getYear(match)} title`}
        </Link>
    );
}

// Ranking periods. "recent" is the last five seasons.
const getRanges = (latestYear) => ({
    recent: { label: 'Last 5 seasons', from: latestYear - 4 },
    all: { label: 'All time', from: 0 },
    season: { label: String(latestYear), from: latestYear },
});

function TeamTile({ team, matches, from, rank, championYear }) {
    const { id, name } = team;
    const teamMatches = getTeamMatches(matches, name);
    const form = teamMatches.slice(-5);
    const played = teamMatches.filter((match) => getYear(match) >= from);
    const totalMatches = played.length;
    const totalWins = countResults(played, name).W;
    const rate = getWinRate(totalWins, totalMatches);

    return (
        <Link to={`/team/${id}`} className={`team-tile${championYear ? ' champion' : ''}`} style={getTeamStyle(name)}>
            <span className="tile-head">
                <span className="tile-dot" aria-hidden="true" />
                <span className="tile-name">{name}</span>
                <span className="tile-rank">{`#${rank}`}</span>
            </span>
            <span className="rate">{`${rate}%`}</span>
            <span className="rate-bar" aria-hidden="true"><i style={{ width: `${rate}%` }} /></span>
            <span className="tile-wins muted">
                {`${totalWins} wins in ${totalMatches}`}
                {championYear && <strong className="tile-champion">{`${championYear} champions`}</strong>}
            </span>
            <span className="form">
                {form.map((match) => <ResultMark key={match.id} result={getResult(match, name)} />)}
            </span>
        </Link>
    );
}

export default function Home({ data }) {
    usePageTitle();
    const history = useHistory();
    const { teams, matches, meta } = data;
    const ranges = getRanges(meta.defaultYear);
    const requested = new URLSearchParams(useLocation().search).get('ranking');
    const ranking = ranges[requested] ? requested : 'recent';
    const { from } = ranges[ranking];

    const currentNames = getCurrentTeams(matches, meta.defaultYear);
    const getRate = ({ name }) => {
        const played = getTeamMatches(matches, name).filter((match) => getYear(match) >= from);
        return played.length ? countResults(played, name).W / played.length : 0;
    };
    const currentTeams = teams
        .filter(({ name }) => currentNames.has(name))
        .sort((a, b) => getRate(b) - getRate(a));
    const champion = getChampions(matches)[meta.defaultYear];
    const formerTeams = teams.filter(({ name }) => !currentNames.has(name));
    const [latest, ...earlier] = matches.slice(-5).reverse();

    return (
        <main className="container page home">
            <div className="intro">
                <div className="intro-text">
                    <h1>Pick a team</h1>
                    <p>See its record, recent results and every match it has played.</p>
                </div>
                <section
                    className={`latest-panel ${isDecided(latest) ? 'winner-panel team-colors' : ''}`}
                    style={isDecided(latest) ? getTeamStyle(latest.matchWinner) : undefined}
                >
                    <h2>{`${getStageLabel(latest) || 'Latest result'}, ${formatDate(latest.date)}`}</h2>
                    <p className="headline"><ResultLink match={latest} teams={teams} /></p>
                    <p>{`${latest.venue}, ${latest.city}. Player of the match: `}<PlayerLink name={latest.playerOfMatch} /></p>
                </section>
            </div>

            <section>
                <div className="section-heading">
                    <h2>Current teams by win percentage</h2>
                    <div className="filters" role="group" aria-label="Period">
                        {Object.entries(ranges).map(([value, { label }]) => (
                            <button
                                key={value}
                                type="button"
                                aria-pressed={ranking === value}
                                onClick={() => history.replace(value === 'recent' ? '/' : `/?ranking=${value}`)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="team-tiles">
                    {currentTeams.map((team, index) => (
                        <TeamTile
                            key={team.id}
                            team={team}
                            matches={matches}
                            from={from}
                            rank={index + 1}
                            championYear={team.name === champion ? meta.defaultYear : null}
                        />
                    ))}
                </div>
                <p className="note">
                    {`Win percentage for ${ranking === 'all' ? 'all seasons' : `${ranges[ranking].label.toLowerCase()}`}. The boxes show the last five results, latest on the right.`}
                </p>
            </section>

            <div className="columns">
                <section>
                    <h2>Earlier results</h2>
                    <ul className="plain-list">
                        {earlier.map((match) => (
                            <li key={match.id} className="earlier-result">
                                <span className="muted">{formatDay(match.date)}</span>
                                <span>
                                    {getStageLabel(match) && <span className="stage-tag">{getStageLabel(match)}</span>}
                                    <ResultLink match={match} teams={teams} />
                                </span>
                            </li>
                        ))}
                    </ul>
                </section>
                <section>
                    <h2>Former teams</h2>
                    <ul className="plain-list">
                        {formerTeams.map(({ id, name, totalWins, totalMatches }) => (
                            <li key={id}>
                                <Link to={`/team/${id}`} className="former-team">
                                    <TeamBadge name={name} />
                                    <strong>{name}</strong>
                                    <span className="muted">{`${totalWins} wins in ${totalMatches}`}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </main>
    );
}
