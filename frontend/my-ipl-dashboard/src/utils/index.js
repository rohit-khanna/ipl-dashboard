import { format, parseISO } from 'date-fns';

export const RESULT_LABELS = { W: 'Won', L: 'Lost', N: 'No result' };

export const formatDay = (date) => format(parseISO(date), 'd MMM');
export const formatDate = (date) => format(parseISO(date), 'd MMM yyyy');
export const getYear = (match) => Number(match.date.slice(0, 4));
export const getWinRate = (wins, total) => (total ? (wins * 100 / total).toFixed(1) : '0.0');
export const showValue = (value) => (value === 'NA' ? 'Not recorded' : value);

export const getTeamMatches = (matches, name) =>
    matches.filter(({ team1, team2 }) => team1 === name || team2 === name);

export const getOpponent = ({ team1, team2 }, name) => (team1 === name ? team2 : team1);

// Address of the list with every match between two teams.
export const getMatchupPath = (teams, name, opponent) => {
    const getId = (teamName) => teams.find((team) => team.name === teamName).id;
    return `/team/${getId(name)}/matches?year=all&opponent=${getId(opponent)}`;
};

export const getResult = ({ matchWinner }, name) => {
    if (matchWinner === 'NA') {
        return 'N';
    }
    return matchWinner === name ? 'W' : 'L';
};

export const countResults = (matches, name) => {
    const counts = { W: 0, L: 0, N: 0 };
    matches.forEach((match) => { counts[getResult(match, name)] += 1; });
    return counts;
};

export const getMargin = ({ result, resultMargin }) => {
    if (result === 'tie') {
        return 'in a super over';
    }
    const unit = resultMargin === '1' ? result.slice(0, -1) : result;
    return `by ${resultMargin} ${unit}`;
};

export const getResultText = (match, name) => {
    const result = getResult(match, name);
    return result === 'N' ? RESULT_LABELS.N : `${RESULT_LABELS[result]} ${getMargin(match)}`;
};

// Names of the teams that played in the latest season.
export const getCurrentTeams = (matches, latestYear) => {
    const names = new Set();
    matches.filter((match) => getYear(match) === latestYear)
        .forEach(({ team1, team2 }) => names.add(team1).add(team2));
    return names;
};

// Winner of each season's final, by year.
export const getChampions = (matches) => {
    const champions = {};
    matches.filter(({ stage }) => stage === 'Final').forEach((match) => { champions[getYear(match)] = match.matchWinner; });
    return champions;
};

// "Final" or "Playoff", or nothing for a league match.
export const getStageLabel = ({ stage }) => (stage === 'League' ? '' : stage);

export const getSeasons = (teamMatches) => [...new Set(teamMatches.map(getYear))];
