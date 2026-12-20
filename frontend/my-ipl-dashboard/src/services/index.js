import axios from 'axios';

// Set REACT_APP_API_URL to use the Java backend. Otherwise read the JSON files in public/data.
const useApi = Boolean(process.env.REACT_APP_API_URL);
const dataUrl = `${process.env.PUBLIC_URL}/data`;
const cache = {};

const loadData = (name) => {
    if (!cache[name]) {
        cache[name] = fetch(`${dataUrl}/${name}`).then((res) => res.json());
    }
    return cache[name];
};

const findTeam = async (teamId) => {
    const teams = await loadData('teams.json');
    return teams.find((team) => String(team.id) === String(teamId));
};

// Matches played by a team, newest first.
const matchesForTeam = (matches, teamName) =>
    matches
        .filter((match) => match.team1 === teamName || match.team2 === teamName)
        .sort((a, b) => b.date.localeCompare(a.date));

export const fetchTeamInfo = async (teamId) => {
    try {
        if (useApi) {
            return await axios.get(`/team/${teamId}`);
        }
        const team = await findTeam(teamId);
        if (!team) {
            return {};
        }
        const matches = matchesForTeam(await loadData('matches.json'), team.name).slice(0, 5);
        return { data: { ...team, matches } };
    } catch (error) {
        console.error("Error while fetching Team Info");
        return {}
    }
}

export const fetchAllTeams = async () => {
    try {
        if (useApi) {
            return await axios.get(`/teams/`);
        }
        return { data: await loadData('teams.json') };
    } catch (error) {
        console.error("Error while fetching Teams");
        return {}
    }
}


export const fetchMatchesForTeam = async (teamId, year) => {
    try {
        if (useApi) {
            return await axios.get(`/team/${teamId}/matches?year=${year}`);
        }
        const team = await findTeam(teamId);
        if (!team) {
            return {};
        }
        const matches = matchesForTeam(await loadData('matches.json'), team.name)
            .filter((match) => match.date.startsWith(`${year}-`));
        return { data: matches };
    } catch (error) {
        console.error("Error while fetching matches");
        return {}
    }
}

// Years in the data, the default year and the latest match date.
export const fetchMeta = async () => {
    try {
        return await loadData('meta.json');
    } catch (error) {
        console.error("Error while fetching meta");
        return {}
    }
}
