const loadJson = async (name) => {
    const response = await fetch(`${process.env.PUBLIC_URL}/data/${name}.json`);
    if (!response.ok) {
        throw new Error(`Could not load ${name}.json`);
    }
    return response.json();
};

// Matches are sorted from oldest to newest by scripts/build_data.py.
export const fetchDashboardData = async () => {
    const [teams, matches, meta] = await Promise.all(['teams', 'matches', 'meta'].map(loadJson));
    return { teams, matches, meta };
};

// Player of the Match awards, only needed on the medal wall.
export const fetchMedalData = async () => {
    const [awards, appearances] = await Promise.all(['awards', 'appearances'].map(loadJson));
    return { awards, appearances };
};
