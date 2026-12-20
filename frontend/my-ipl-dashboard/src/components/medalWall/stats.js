const inView = ({ season, team }) => (row) =>
    (!season || row.season === season) && (!team || row.team === team);

const getMinMatches = ({ season, team }) => {
    if (season) {
        return 10;
    }
    return team ? 25 : 50;
};

// All players who share the top value.
const getLeaders = (board, getValue) => {
    const top = Math.max(...board.map(getValue));
    const names = board.filter((row) => getValue(row) === top).map(({ player }) => player);
    return { top, names: names.length > 3 ? `${names.length} players level` : names.join(', ') };
};

export const getPerAward = ({ matches, awards }) => (matches / awards).toFixed(1);

// One row per winner, most awards first.
export const getBoard = ({ awards, appearances }, view) => {
    const rows = {};
    awards.filter(inView(view)).forEach((award) => {
        const row = rows[award.player] || { player: award.player, awards: 0, playoffs: 0, finals: 0, matches: 0, medals: [] };
        row.awards += 1;
        row.playoffs += award.stage === 'Playoff' ? 1 : 0;
        row.finals += award.stage === 'Final' ? 1 : 0;
        row.medals.push(award);
        rows[award.player] = row;
    });
    appearances.filter(inView(view)).forEach(({ player, matches }) => {
        if (rows[player]) {
            rows[player].matches += matches;
        }
    });
    return Object.values(rows).sort((a, b) =>
        b.awards - a.awards || a.matches - b.matches || a.player.localeCompare(b.player));
};

export const getHeadline = (board, { appearances }, view) => {
    const minMatches = getMinMatches(view);
    const leaders = getLeaders(board, (row) => row.awards);
    const bigStage = getLeaders(board, (row) => row.playoffs + row.finals);
    const best = board.filter(({ matches }) => matches >= minMatches)
        .sort((a, b) => a.matches / a.awards - b.matches / b.awards)[0];
    const total = board.reduce((sum, row) => sum + row.awards, 0);
    const played = appearances.filter(inView(view)).reduce((sum, row) => sum + row.matches, 0);

    return {
        leaders,
        total,
        minMatches,
        bigStage: bigStage.top ? `${bigStage.names} (${bigStage.top})` : 'None',
        best: best ? `${best.player}, 1 in ${getPerAward(best)}` : 'None',
        averageRate: total / played,
    };
};

// Awards per season for one player. The season filter does not apply here.
export const getSeasonCounts = (awards, player, team) => {
    const counts = {};
    awards.filter((award) => award.player === player && (!team || award.team === team))
        .forEach(({ season }) => { counts[season] = (counts[season] || 0) + 1; });
    return Object.entries(counts).map(([season, count]) => ({ season: Number(season), count }));
};
