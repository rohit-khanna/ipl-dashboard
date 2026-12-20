import React from 'react';
import { getPerAward } from './stats';

const LABEL_COUNT = 24;
// Guide lines for a fixed rate: one award every n matches.
const GUIDES = [5, 10];

const getStep = (max) => [1, 2, 5, 10, 20, 50, 100].find((step) => max / step <= 6) || 200;

const getTicks = (max) => {
    const step = getStep(max);
    return Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
};

// Where a line from zero at this rate leaves the plot, in percent of each axis.
const getEnd = (rate, maxMatches, maxAwards) => {
    const y = maxMatches * rate * 100 / maxAwards;
    return y <= 100 ? { x: 100, y } : { x: 10000 / y, y: 100 };
};

// Label the players furthest above the average. Skip a label that would cover another label or dot.
// Positions are percentages, and the text size is estimated for a wide screen.
const getLabels = (points, selected, notes) => {
    const taken = [];
    const sides = {};
    [...points]
        .sort((a, b) => (b.player === selected) - (a.player === selected)
            || Boolean(notes[b.player]) - Boolean(notes[a.player]) || b.score - a.score)
        .slice(0, LABEL_COUNT)
        .forEach((point) => {
            const width = 0.8 + Math.max(point.player.length * 0.65, (notes[point.player] || '').length * 0.58);
            const isFree = ({ left, right }) => left >= 0 && right <= 100
                && !taken.some((other) => left < other.right && right > other.left && Math.abs(point.y - other.y) < 4.5)
                && !points.some((other) =>
                    other !== point && other.x > left && other.x < right && Math.abs(point.y - other.y) < 3);
            const box = [
                { side: 'right', left: point.x + 0.6, right: point.x + 0.6 + width },
                { side: 'left', left: point.x - 0.6 - width, right: point.x - 0.6 },
            ].find(isFree);
            if (box) {
                taken.push({ ...box, y: point.y });
                sides[point.player] = box.side;
            }
        });
    return sides;
};

export default function RateChart({ board, averageRate, minMatches, selected, onSelect }) {
    const maxMatches = Math.max(...board.map(({ matches }) => matches)) * 1.04;
    const maxAwards = Math.max(...board.map(({ awards }) => awards)) * 1.08;
    const points = board.map((row) => ({
        ...row,
        x: row.matches * 100 / maxMatches,
        y: row.awards * 100 / maxAwards,
        score: row.awards - row.matches * averageRate,
    }));
    const best = points.filter(({ matches }) => matches >= minMatches)
        .sort((a, b) => a.matches / a.awards - b.matches / b.awards)[0];
    const notes = best ? { [best.player]: `Best rate: 1 in ${getPerAward(best)}` } : {};
    const labels = getLabels(points, selected, notes);
    const average = getEnd(averageRate, maxMatches, maxAwards);
    const guides = GUIDES.filter((n) => Math.abs(n * averageRate - 1) > 0.2)
        .map((n) => ({ n, ...getEnd(1 / n, maxMatches, maxAwards) }));
    // The area above the average line: from zero, along the line, then back by the top corners.
    const above = ['0,100', `${average.x},${100 - average.y}`, average.x === 100 ? '100,0' : '', '0,0'].join(' ');
    const getEndStyle = ({ x, y }) => (x === 100 ? { right: 0, bottom: `${y}%` } : { left: `${x}%`, top: 0 });

    return (
        <div className="rate-chart">
            <span className="muted">Awards</span>
            <div className="plot">
                {getTicks(maxAwards).map((tick) => (
                    <span key={tick} className="y-tick" style={{ bottom: `${tick * 100 / maxAwards}%` }}>{tick}</span>
                ))}
                {getTicks(maxMatches).map((tick) => (
                    <span key={tick} className="x-tick" style={{ left: `${tick * 100 / maxMatches}%` }}>{tick}</span>
                ))}
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <polygon className="above-area" points={above} />
                    {guides.map(({ n, x, y }) => (
                        <line key={n} className="guide" x1="0" y1="100" x2={x} y2={100 - y} />
                    ))}
                    <line className="average" x1="0" y1="100" x2={average.x} y2={100 - average.y} />
                </svg>
                <span className="area-label" aria-hidden="true">Wins more than average</span>
                {guides.map(({ n, x, y }) => (
                    <span key={n} className={`end-label ${x === 100 ? 'at-right' : 'at-top'}`} style={getEndStyle({ x, y })} aria-hidden="true">
                        {`1 in ${n}`}
                    </span>
                ))}
                <span className={`end-label average-label ${average.x === 100 ? 'at-right' : 'at-top'}`} style={getEndStyle(average)} aria-hidden="true">
                    {`Average, 1 in ${Math.round(1 / averageRate)}`}
                </span>
                {points.map(({ player, awards, matches, x, y, score }) => (
                    // Only players with enough matches count as above average, so a lucky few games do not.
                    <button
                        key={player}
                        type="button"
                        className={`dot ${score > 0 && matches >= minMatches ? 'above' : 'below'}`}
                        style={{ left: `${x}%`, bottom: `${y}%` }}
                        aria-pressed={player === selected}
                        aria-label={`${player}: ${awards} awards in ${matches} matches`}
                        onClick={() => onSelect(player)}
                    >
                        {labels[player] && (
                            <span className={`label ${labels[player]}`}>
                                {player}
                                {notes[player] && <small>{notes[player]}</small>}
                            </span>
                        )}
                        <span className={`tip ${x > 75 ? 'to-left' : ''} ${y > 80 ? 'down' : ''}`} aria-hidden="true">
                            <strong>{player}</strong>
                            {`${awards} awards in ${matches} matches`}
                            <br />
                            {`1 award every ${getPerAward({ matches, awards })} matches`}
                        </span>
                    </button>
                ))}
            </div>
            <span className="muted x-label">Matches played</span>
        </div>
    );
}
