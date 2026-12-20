import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

const CSK = 'Chennai Super Kings';
const MI = 'Mumbai Indians';

const match = {
    id: 1, city: 'Mumbai', date: '2024-04-14', stage: 'Final', playerOfMatch: 'A Player', venue: 'Wankhede Stadium', team1: CSK, team2: MI,
    tossWinner: MI, tossDecision: 'field', matchWinner: CSK, result: 'runs', resultMargin: '20', umpire1: 'NA', umpire2: 'NA',
};
const MATCHES = [
    { ...match, id: 2, date: '2023-04-08', stage: 'League' },
    { ...match, id: 3, date: '2024-04-10', stage: 'League', matchWinner: 'NA', result: 'no result', resultMargin: 'NA' },
    match,
];
const award = {
    player: 'Asha Player', season: 2023, date: '2023-04-08', stage: 'League', team: CSK, opponent: MI,
    venue: 'Wankhede Stadium', did: '50 off 30', result: 'Won',
};

const FILES = {
    teams: [
        { id: 1, name: CSK, totalMatches: 1, totalWins: 1 },
        { id: 2, name: MI, totalMatches: 1, totalWins: 0 },
    ],
    matches: MATCHES,
    meta: { years: [2023, 2024], defaultYear: 2024, latestDate: '2024-04-14' },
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
    window.location.hash = '#/';
    window.scrollTo = jest.fn();
    Element.prototype.scrollIntoView = jest.fn();
    global.fetch = jest.fn(async (url) => ({
        ok: true,
        json: async () => FILES[url.match(/(\w+)\.json$/)[1]],
    }));
});

test('opens the medal wall and filters it by team', async () => {
    render(<App />);
    expect(await screen.findByText(/3 matches, 2023/)).toBeInTheDocument();

    userEvent.click(screen.getByRole('link', { name: 'Medal wall' }));

    expect(await screen.findByRole('heading', { name: 'The IPL medal wall' })).toBeInTheDocument();
    expect((await screen.findAllByText('Asha Player', { selector: '.stat-note' }))[0]).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bina Player, 1 award' })).toBeInTheDocument();

    userEvent.selectOptions(screen.getByLabelText('Team'), MI);

    expect(screen.getByText('Bina Player', { selector: '.stat-note' })).toBeInTheDocument();
    expect(window.location.hash).toBe(`#/medals?team=${encodeURIComponent(MI).replace(/%20/g, '+')}`);
    expect(screen.queryByRole('button', { name: /Asha Player/ })).not.toBeInTheDocument();
});

test('keeps the match list filters in the address', async () => {
    window.location.hash = `#/team/1/matches?year=2024`;
    render(<App />);
    expect(await screen.findByRole('heading', { name: `${CSK} Won 1 of 2 in 2024` })).toBeInTheDocument();
    expect(document.title).toBe('CSK 2024 | IPL Dashboard');

    userEvent.click(screen.getByRole('button', { name: 'No result 1' }));
    expect(window.location.hash).toBe('#/team/1/matches?year=2024&result=N');
    expect(screen.getAllByRole('row')).toHaveLength(2);

    userEvent.selectOptions(screen.getByLabelText('Season'), 'all');
    expect(screen.getByRole('heading', { name: `${CSK} Won 2 of 3 in all seasons` })).toBeInTheDocument();
});

test('moves focus to the heading on a new page', async () => {
    render(<App />);
    userEvent.click(await screen.findByRole('link', { name: 'Medal wall' }));
    expect((await screen.findAllByText('Asha Player', { selector: '.stat-note' }))[0]).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'The IPL medal wall' })).toHaveFocus();
});

test('links a result to all matches between the two teams', async () => {
    render(<App />);
    userEvent.click((await screen.findAllByRole('link', { name: `${CSK} beat ${MI} by 20 runs to win the 2024 title` }))[0]);
    expect(window.location.hash).toBe('#/team/1/matches?year=all&opponent=2');
    expect(screen.getByRole('heading', { name: `${CSK} Won 2 of 3 against ${MI} in all seasons` })).toBeInTheDocument();

    userEvent.click(screen.getAllByRole('link', { name: MI }).pop());
    expect(screen.getByRole('heading', { name: MI })).toBeInTheDocument();
    expect(window.location.hash).toBe('#/team/2');
});

test('shows the champions and ranks teams by the chosen period', async () => {
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Final, 14 Apr 2024' })).toBeInTheDocument();
    expect(screen.getByText('2024 champions')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Last 5 seasons' })).toHaveAttribute('aria-pressed', 'true');

    userEvent.click(screen.getByRole('button', { name: '2024' }));
    expect(window.location.hash).toBe('#/?ranking=season');
    expect(screen.getByText('1 wins in 2')).toBeInTheDocument();
});

test('highlights a match when its season block is selected', async () => {
    window.location.hash = '#/team/1/matches?year=2024&result=N';
    render(<App />);
    userEvent.click(await screen.findByRole('button', { name: `14 Apr, ${MI}: Won by 20 runs` }));
    expect(window.location.hash).toBe('#/team/1/matches?year=2024');
    expect(document.querySelector('tr.selected')).toHaveTextContent('Won by 20 runs');
});

test('opens a player of the match on the medal wall', async () => {
    window.location.hash = '#/team/1/matches?year=2024';
    render(<App />);
    userEvent.click((await screen.findAllByRole('link', { name: 'A Player' }))[0]);
    expect(window.location.hash).toBe('#/medals?player=A%20Player');

    window.location.hash = '#/medals?player=Bina+Player';
    expect(await screen.findByRole('heading', { name: 'Every award in this view: Bina Player' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Find a player'), { target: { value: 'Asha Player' } });
    expect(screen.getByRole('heading', { name: 'Every award in this view: Asha Player' })).toBeInTheDocument();
});

test('finds a player by a lowercase or partial name', async () => {
    window.location.hash = '#/medals';
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'The IPL medal wall' })).toBeInTheDocument();
    const search = (value) => fireEvent.change(screen.getByLabelText('Find a player'), { target: { value } });

    search('bina');
    expect(screen.getByRole('heading', { name: 'Every award in this view: Bina Player' })).toBeInTheDocument();

    // Both players match, so the selection stays as it was.
    search('player');
    expect(screen.getByRole('heading', { name: 'Every award in this view: Bina Player' })).toBeInTheDocument();

    search('asha player');
    expect(screen.getByRole('heading', { name: 'Every award in this view: Asha Player' })).toBeInTheDocument();
});
