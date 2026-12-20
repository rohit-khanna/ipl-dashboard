import React from 'react';
import { Link } from 'react-router-dom';
import { ResultMark, TeamBadge, usePageTitle } from '../common';
import { getTeamCode, getTeamStyle } from '../../teams';
import {
    formatDate, formatDay, getCurrentTeams, getMargin, getMatchupPath, getOpponent, getResult, getTeamMatches, getWinRate,
    showValue,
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
        </Link>
    );
}

function TeamTile({ team, matches }) {
    const { id, name, totalMatches, totalWins } = team;
    const form = getTeamMatches(matches, name).slice(-5);

    return (
        <Link to={`/team/${id}`} className="team-tile">
            <span className="tile-name team-colors" style={getTeamStyle(name)}>{name}</span>
            <span className="tile-rate">
                <span className="rate">{`${getWinRate(totalWins, totalMatches)}%`}</span>
                <span className="code">{getTeamCode(name)}</span>
            </span>
            <span className="muted">{`${totalWins} wins in ${totalMatches}`}</span>
            <span className="form">
                {form.map((match) => <ResultMark key={match.id} result={getResult(match, name)} />)}
            </span>
        </Link>
    );
}

export default function Home({ data }) {
    usePageTitle();
    const { teams, matches, meta } = data;
    const currentNames = getCurrentTeams(matches, meta.defaultYear);
    const currentTeams = teams
        .filter(({ name }) => currentNames.has(name))
        .sort((a, b) => b.totalWins / b.totalMatches - a.totalWins / a.totalMatches);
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
                    <h2>{`Latest result, ${formatDate(latest.date)}`}</h2>
                    <p className="headline"><ResultLink match={latest} teams={teams} /></p>
                    <p>{`${latest.venue}, ${latest.city}. Player of the match: ${showValue(latest.playerOfMatch)}`}</p>
                </section>
            </div>

            <section>
                <div className="section-heading">
                    <h2>Current teams by win percentage</h2>
                    <span className="muted">Last five results, latest on the right</span>
                </div>
                <div className="team-tiles">
                    {currentTeams.map((team) => <TeamTile key={team.id} team={team} matches={matches} />)}
                </div>
            </section>

            <div className="columns">
                <section>
                    <h2>Earlier results</h2>
                    <ul className="plain-list">
                        {earlier.map((match) => (
                            <li key={match.id} className="earlier-result">
                                <span className="muted">{formatDay(match.date)}</span>
                                <span><ResultLink match={match} teams={teams} /></span>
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
