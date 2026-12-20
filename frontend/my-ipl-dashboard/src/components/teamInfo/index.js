import React from 'react';
import { Link } from 'react-router-dom';
import { PlayerLink, ResultMark, TeamBadge, usePageTitle } from '../common';
import SeasonChart from './SeasonChart';
import TeamNav from './TeamNav';
import { getTeamCode, getTeamStyle } from '../../teams';
import {
    countResults, formatDate, formatDay, getChampions, getCurrentTeams, getMargin, getMatchupPath, getOpponent, getResult,
    getResultText, getStageLabel, getTeamMatches, getWinRate,
    showValue,
} from '../../utils';
import './TeamInfo.scss';

const getHeadline = (match, name) => {
    const opponent = getOpponent(match, name);
    const result = getResult(match, name);
    if (result === 'N') {
        return `No result against ${opponent}`;
    }
    return `${result === 'W' ? 'Beat' : 'Lost to'} ${opponent} ${getMargin(match)}`;
};

function LatestMatch({ match, name, teams }) {
    const details = {
        'Player of the match': <PlayerLink name={match.playerOfMatch} />,
        Venue: `${match.venue}, ${match.city}`,
        Toss: `${getTeamCode(match.tossWinner)} won, chose to ${match.tossDecision}`,
        Umpires: `${showValue(match.umpire1)}, ${showValue(match.umpire2)}`,
    };

    return (
        <section className="latest-panel">
            <p>{`${getStageLabel(match) || 'Latest match'}, ${formatDate(match.date)}`}</p>
            <h2>
                <Link to={getMatchupPath(teams, name, getOpponent(match, name))} className="quiet-link">
                    {getHeadline(match, name)}
                </Link>
            </h2>
            <dl>
                {Object.entries(details).map(([label, value]) => (
                    <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}

function HeadToHead({ teamMatches, name, teams, currentNames }) {
    const records = [...currentNames]
        .filter((opponent) => opponent !== name)
        .map((opponent) => {
            const played = getTeamMatches(teamMatches, opponent);
            const { W, L } = countResults(played, name);
            return { opponent, played: played.length, won: W, lost: L };
        })
        .filter(({ played }) => played > 0)
        .sort((a, b) => b.won / b.played - a.won / a.played || a.opponent.localeCompare(b.opponent));

    return (
        <section>
            <h2>Against current teams</h2>
            <table className="data-table head-to-head">
                <thead>
                    <tr>
                        <th scope="col">Opponent</th>
                        <th scope="col">Won</th>
                        <th scope="col">Lost</th>
                        <th scope="col">Win %</th>
                    </tr>
                </thead>
                <tbody>
                    {records.map(({ opponent, played, won, lost }) => (
                        <tr key={opponent}>
                            <th scope="row">
                                <Link to={getMatchupPath(teams, name, opponent)} className="team-cell quiet-link">
                                    <TeamBadge name={opponent} />
                                    <span>{opponent}</span>
                                </Link>
                            </th>
                            <td>{won}</td>
                            <td>{lost}</td>
                            <td className={won * 2 >= played ? '' : 'muted'}>{getWinRate(won, played)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <p className="note">Select a team to see every match. Win % is wins out of all matches, including no results.</p>
        </section>
    );
}

export default function TeamInfo({ data, team }) {
    const { teams, matches, meta } = data;
    const { id, name, totalMatches, totalWins } = team;
    usePageTitle(name);
    const teamMatches = getTeamMatches(matches, name);
    const currentNames = getCurrentTeams(matches, meta.defaultYear);
    const { L, N } = countResults(teamMatches, name);
    const [latest, ...earlier] = teamMatches.slice(-5).reverse();
    const stats = { Won: totalWins, Lost: L, 'No result': N, 'Win rate': `${getWinRate(totalWins, totalMatches)}%` };

    return (
        <main className="team-info">
            <div className="container">
                <TeamNav teams={teams} currentNames={currentNames} selectedId={id} />
            </div>

            <section className="team-band team-colors" style={getTeamStyle(name)}>
                <div className="container">
                    <h1>{name}</h1>
                    <dl className="stats">
                        {Object.entries(stats).map(([label, value]) => (
                            <div key={label}>
                                <dt>{label}</dt>
                                <dd>{value}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            <div className="container page">
                <SeasonChart teamId={id} name={name} teamMatches={teamMatches} champions={getChampions(matches)} />

                <div className="columns">
                    <div className="recent">
                        <LatestMatch match={latest} name={name} teams={teams} />
                        <section>
                            <div className="section-heading">
                                <h2>Before that</h2>
                                <Link to={`/team/${id}/matches?year=all`} className="text-link">See all matches</Link>
                            </div>
                            <ul className="plain-list">
                                {earlier.map((match) => (
                                    <li key={match.id}>
                                        <Link
                                            to={getMatchupPath(teams, name, getOpponent(match, name))}
                                            className="recent-match"
                                        >
                                            <ResultMark result={getResult(match, name)} />
                                            <TeamBadge name={getOpponent(match, name)} />
                                            <span>
                                                <strong className="row-link">{getOpponent(match, name)}</strong>
                                                <span className="muted">
                                                    {[getResultText(match, name), getStageLabel(match)].filter(Boolean).join(', ')}
                                                </span>
                                            </span>
                                            <span className="muted when">
                                                <span>{formatDay(match.date)}</span>
                                                <span>{match.city}</span>
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    </div>
                    <HeadToHead teamMatches={teamMatches} name={name} teams={teams} currentNames={currentNames} />
                </div>
            </div>
        </main>
    );
}
