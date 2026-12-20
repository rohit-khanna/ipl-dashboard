import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

const CSK = 'Chennai Super Kings';
const MI = 'Mumbai Indians';

const match = {
    id: 1, city: 'Mumbai', date: '2024-04-14', playerOfMatch: 'A Player', venue: 'Wankhede Stadium', team1: CSK, team2: MI,
    tossWinner: MI, tossDecision: 'field', matchWinner: CSK, result: 'runs', resultMargin: '20', umpire1: 'NA', umpire2: 'NA',
};
const award = {
    player: 'Asha Player', season: 2023, date: '2023-04-08', stage: 'League', team: CSK, opponent: MI,
    venue: 'Wankhede Stadium', did: '50 off 30', result: 'Won',
};

const FILES = {
    teams: [
        { id: 1, name: CSK, totalMatches: 1, totalWins: 1 },
        { id: 2, name: MI, totalMatches: 1, totalWins: 0 },
    ],
    matches: [match],
    meta: { years: [2024], defaultYear: 2024, latestDate: '2024-04-14' },
    awards: [
        award,
        { ...award, season: 2024, date: '2024-04-14', stage: 'Final', did: '4/28' },
        { ...award, player: 'Bina Player', season: 2024, date: '2024-04-20', team: MI, opponent: CSK },
    ],
    appearances: [
        { player: 'Asha Player', season: 2023, team: CSK, matches: 10 },
        { player: 'Asha Player', season: 2024, team: CSK, matches: 12 },
        { player: 'Bina Player', season: 2024, team: MI, matches: 14 },
    ],
};

beforeEach(() => {
    window.scrollTo = jest.fn();
    global.fetch = jest.fn(async (url) => ({
        ok: true,
        json: async () => FILES[url.match(/(\w+)\.json$/)[1]],
    }));
});

test('opens the medal wall and filters it by team', async () => {
    render(<App />);
    expect(await screen.findByText(/1 matches, 2024/)).toBeInTheDocument();

    userEvent.click(screen.getByRole('link', { name: 'Medal wall' }));

    expect(await screen.findByRole('heading', { name: 'The IPL medal wall' })).toBeInTheDocument();
    expect(screen.getByText('Asha Player (2)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bina Player, 1 award' })).toBeInTheDocument();

    userEvent.selectOptions(screen.getByLabelText('Team'), MI);

    expect(screen.getByText('Bina Player (1)')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Asha Player/ })).not.toBeInTheDocument();
});
