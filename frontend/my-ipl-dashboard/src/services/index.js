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
