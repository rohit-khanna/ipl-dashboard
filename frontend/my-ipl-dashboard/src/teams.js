// Team codes and colors. Sources are listed in REFERENCES.md.
const DARK_TEXT = '#07100C';
const LIGHT_TEXT = '#FFFFFF';

const TEAMS = {
    'Chennai Super Kings': { code: 'CSK', color: '#F9ED25', accent: '#0668B3', text: DARK_TEXT, edge: DARK_TEXT },
    'Deccan Chargers': { code: 'DCH', color: '#425170', accent: '#AE0B2C', text: LIGHT_TEXT },
    'Delhi Capitals': { code: 'DC', color: '#253E8A', accent: '#F04945', text: LIGHT_TEXT },
    'Gujarat Lions': { code: 'GL', color: '#A8480C', accent: '#A8480C', text: LIGHT_TEXT },
    'Gujarat Titans': { code: 'GT', color: '#0B1D34', accent: '#BD9E5E', text: LIGHT_TEXT, stripe: '#BD9E5E' },
    'Kochi Tuskers Kerala': { code: 'KTK', color: '#7F3F98', accent: '#03B3DC', text: LIGHT_TEXT },
    'Kolkata Knight Riders': { code: 'KKR', color: '#602F92', accent: '#F2C028', text: LIGHT_TEXT },
    'Lucknow Super Giants': { code: 'LSG', color: '#AA003B', accent: '#F1A348', text: LIGHT_TEXT },
    'Mumbai Indians': { code: 'MI', color: '#005289', accent: '#EDCE83', text: LIGHT_TEXT },
    'Pune Warriors': { code: 'PW', color: '#EA4C2D', accent: '#FCF105', text: DARK_TEXT },
    'Punjab Kings': { code: 'PBKS', color: '#D52027', accent: '#FFDEAD', text: LIGHT_TEXT },
    'Rajasthan Royals': { code: 'RR', color: '#DE0D5E', accent: '#26235E', text: LIGHT_TEXT },
    'Rising Pune Supergiant': { code: 'RPS', color: '#9E3495', accent: '#FBCE58', text: LIGHT_TEXT },
    'Royal Challengers Bengaluru': { code: 'RCB', color: '#D6272E', accent: '#001F61', text: LIGHT_TEXT },
    'Sunrisers Hyderabad': { code: 'SRH', color: '#F04E23', accent: '#FF7D19', text: DARK_TEXT },
};

// A new team still works before its colors are added above.
const getTeam = (name) =>
    TEAMS[name] || { code: name.slice(0, 3).toUpperCase(), color: '#425170', accent: '#A9BDB2', text: LIGHT_TEXT };

export const getTeamCode = (name) => getTeam(name).code;

// CSS variables for team colors. On the dark page a team color is a thin stripe,
// so a team whose color is almost black uses a lighter stripe.
export const getTeamStyle = (name) => {
    const { color, accent, text, edge = color, stripe = color } = getTeam(name);
    return { '--team-color': stripe, '--team-accent': accent, '--team-text': text, '--team-edge': edge };
};
