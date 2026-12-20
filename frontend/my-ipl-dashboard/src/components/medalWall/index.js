import React, { useEffect, useState } from 'react';
import { fetchMedalData } from '../../services';
import { usePageTitle } from '../common';
import { formatDate } from '../../utils';
import RateChart from './RateChart';
import { getBoard, getHeadline, getPerAward, getSeasonCounts } from './stats';
import './MedalWall.scss';

// Kept between visits, so the Back button can restore the scroll position.
let savedData = null;

const ALL = { season: 0, team: '', top: 20 };
const PEAK_PLAYERS = 12;
const STAGES = { League: 'League match', Playoff: 'Playoff', Final: 'Final' };
const SHAPES = {
    League: <circle cx="10" cy="10" r="7" />,
    Playoff: <path d="M10 1 19 10 10 19 1 10Z" />,
    Final: <path d="M10 0 12.7 6.6 19.8 7 14.3 11.5 16.1 18.4 10 14.6 3.9 18.4 5.7 11.5 0.2 7 7.3 6.6Z" />,
};

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

function Medal({ stage, title }) {
    return (
        <svg className={`medal stage-${stage}`} viewBox="0 0 20 20" aria-hidden="true">
            {title && <title>{title}</title>}
            {SHAPES[stage]}
        </svg>
    );
}

function Select({ label, value, onChange, children }) {
    return (
        <label>
            <span className="muted">{label}</span>
            <select value={value} onChange={(event) => onChange(event.target.value)}>{children}</select>
        </label>
    );
}

function Wall({ board, selected, onSelect }) {
    return (
        <div style={{ '--max': Math.max(board[0].awards, 8) }}>
            {board.map(({ player, awards, medals }) => (
                <button
                    key={player}
                    type="button"
                    className="player-row"
                    aria-pressed={player === selected}
                    aria-label={`${player}, ${plural(awards, 'award')}`}
                    onClick={() => onSelect(player)}
                >
                    <span className="name">{player}</span>
                    <span className="medals">
                        {medals.map(({ date, did, team, opponent, stage }) => (
                            <Medal
                                key={date}
                                stage={stage}
                                title={`${did}, ${team} v ${opponent}, ${formatDate(date)} (${STAGES[stage]})`}
                            />
                        ))}
                        <strong>{awards}</strong>
                    </span>
                </button>
            ))}
        </div>
    );
}

function Peaks({ board, awards, team, seasons, selected, onSelect }) {
    const rows = board.map(({ player }) => ({ player, counts: getSeasonCounts(awards, player, team) }));
    const max = Math.max(...rows.flatMap(({ counts }) => counts.map(({ count }) => count)));
    const getLeft = (season) => (season - seasons[0] + 0.5) * 100 / seasons.length;

    return (
        <div className="peaks">
            <div className="player-row peak-years muted" aria-hidden="true">
                <span className="name" />
                <span className="track">
                    {seasons.map((season) => (
                        <span key={season} style={{ left: `${getLeft(season)}%` }}>{`'${String(season).slice(2)}`}</span>
                    ))}
                </span>
            </div>
            {rows.map(({ player, counts }) => {
                const first = getLeft(counts[0].season);
                const last = getLeft(counts[counts.length - 1].season);
                const summary = counts.map(({ season, count }) => `${season}: ${count}`).join(', ');
                return (
                    <button
                        key={player}
                        type="button"
                        className="player-row"
                        aria-pressed={player === selected}
                        aria-label={`${player}. ${summary}`}
                        onClick={() => onSelect(player)}
                    >
                        <span className="name">{player}</span>
                        <span className="track">
                            <i className="career" style={{ left: `${first}%`, width: `${last - first}%` }} />
                            {counts.map(({ season, count }) => (
                                <i
                                    key={season}
                                    className="bubble"
                                    style={{ left: `${getLeft(season)}%`, '--scale': Math.sqrt(count / max) }}
                                    title={`${season}: ${plural(count, 'award')}`}
                                />
                            ))}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

function AwardTable({ medals }) {
    return (
        <div className="table-scroll" tabIndex="0" role="region" aria-label="Awards">
            <table className="data-table">
                <thead>
                    <tr>
                        {['Date', 'Performance', 'For', 'Against', 'Stage', 'Result', 'Venue'].map((title) => (
                            <th key={title} scope="col">{title}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {[...medals].reverse().map(({ date, did, team, opponent, stage, result, venue }) => (
                        <tr key={date}>
                            <td>{formatDate(date)}</td>
                            <td><strong>{did}</strong></td>
                            <td>{team}</td>
                            <td>{opponent}</td>
                            <td>{STAGES[stage]}</td>
                            <td>{result}</td>
                            <td>{venue}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function Leaderboard({ board }) {
    return (
        <details>
            <summary>Full leaderboard as a table</summary>
            <div className="table-scroll" tabIndex="0" role="region" aria-label="Full leaderboard">
                <table className="data-table">
                    <thead>
                        <tr>
                            {['Player', 'Awards', 'Playoffs', 'Finals', 'Matches', 'Matches per award'].map((title) => (
                                <th key={title} scope="col">{title}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {board.map((row) => (
                            <tr key={row.player}>
                                <th scope="row">{row.player}</th>
                                <td>{row.awards}</td>
                                <td>{row.playoffs}</td>
                                <td>{row.finals}</td>
                                <td>{row.matches}</td>
                                <td>{getPerAward(row)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </details>
    );
}

function MedalCharts({ data, seasons, view, board, player, onSelect }) {
    const headline = getHeadline(board, data, view);
    const current = board.find((row) => row.player === player) || board[0];

    return (
        <>
            <dl className="medal-stats">
                <div><dt>Most awards</dt><dd>{`${headline.leaders.names} (${headline.leaders.top})`}</dd></div>
                <div><dt>Awards in this view</dt><dd>{headline.total.toLocaleString('en')}</dd></div>
                <div><dt>Different winners</dt><dd>{board.length}</dd></div>
                <div><dt>Most won in finals and playoffs</dt><dd>{headline.bigStage}</dd></div>
                <div>
                    <dt>{`Wins it most often, minimum ${headline.minMatches} matches`}</dt>
                    <dd>{headline.best}</dd>
                </div>
            </dl>

            <section>
                <div className="section-heading">
                    <h2>Most awards</h2>
                    <span className="stage-key muted">
                        {Object.entries(STAGES).map(([stage, label]) => (
                            <span key={stage}><Medal stage={stage} />{label}</span>
                        ))}
                    </span>
                </div>
                <Wall board={board.slice(0, view.top)} selected={player} onSelect={onSelect} />
                <p className="note">Medals run from the first award to the latest. Select a player to highlight them in every chart.</p>
            </section>

            <section>
                <div className="section-heading"><h2>When each player peaked</h2></div>
                <Peaks
                    board={board.slice(0, PEAK_PLAYERS)}
                    awards={data.awards}
                    team={view.team}
                    seasons={seasons}
                    selected={player}
                    onSelect={onSelect}
                />
                <p className="note">{`The top ${PEAK_PLAYERS} players in this view, across all seasons. A bigger circle means more awards that season.`}</p>
            </section>

            <section>
                <div className="section-heading"><h2>Who wins it most often for the matches played?</h2></div>
                <RateChart board={board} averageRate={headline.averageRate} selected={player} onSelect={onSelect} />
                <p className="note">
                    {`Each dot is a player with at least one award. The dashed line is the average for everyone who played: 1 award in ${Math.round(1 / headline.averageRate)} matches.`}
                </p>
            </section>

            <section>
                <div className="section-heading"><h2>{`Every award in this view: ${current.player}`}</h2></div>
                <AwardTable medals={current.medals} />
            </section>

            <Leaderboard board={board} />
        </>
    );
}

export default function MedalWall() {
    usePageTitle('Medal wall');
    const [data, setData] = useState(savedData);
    const [hasError, setHasError] = useState(false);
    const [view, setView] = useState(ALL);
    const [player, setPlayer] = useState('');

    useEffect(() => {
        if (savedData) {
            return undefined;
        }
        let isOpen = true;
        fetchMedalData().then((result) => {
            savedData = result;
            if (isOpen) {
                setData(result);
            }
        }).catch((error) => {
            console.error(error);
            if (isOpen) {
                setHasError(true);
            }
        });
        return () => { isOpen = false; };
    }, []);

    if (!data) {
        return (
            <main className="container page medal-wall">
                {/* Same structure as the loaded page, so the heading keeps its focus. */}
                <div><h1>The IPL medal wall</h1></div>
                <p className="message">{hasError ? 'Could not load the awards. Please reload the page.' : 'Loading awards...'}</p>
            </main>
        );
    }

    const seasons = [...new Set(data.awards.map(({ season }) => season))];
    const teams = [...new Set(data.awards.map(({ team }) => team))].sort();
    const board = getBoard(data, view);
    const selectPlayer = (name) => setPlayer(name === player ? '' : name);
    const reset = () => {
        setView(ALL);
        setPlayer('');
    };

    return (
        <main className="container page medal-wall">
            <div>
                <h1>The IPL medal wall</h1>
                <p className="muted">{`Every Player of the Match award is one medal. Seasons ${seasons[0]} to ${seasons[seasons.length - 1]}.`}</p>
            </div>

            <div className="controls">
                <Select label="Season" value={view.season} onChange={(value) => setView({ ...view, season: Number(value) })}>
                    <option value={0}>All seasons</option>
                    {[...seasons].reverse().map((season) => <option key={season} value={season}>{season}</option>)}
                </Select>
                <Select label="Team" value={view.team} onChange={(team) => setView({ ...view, team })}>
                    <option value="">All teams</option>
                    {teams.map((team) => <option key={team} value={team}>{team}</option>)}
                </Select>
                <Select label="Players shown" value={view.top} onChange={(value) => setView({ ...view, top: Number(value) })}>
                    {[10, 20, 40, 80].map((top) => <option key={top} value={top}>{`Top ${top}`}</option>)}
                </Select>
                <button type="button" onClick={reset}>Reset</button>
            </div>

            {board.length ? (
                <MedalCharts data={data} seasons={seasons} view={view} board={board} player={player} onSelect={selectPlayer} />
            ) : <p className="message">No awards for this team in this season.</p>}
        </main>
    );
}
