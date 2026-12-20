import React, { useEffect, useState } from 'react';
import { HashRouter as Router, Link, Route, Switch } from 'react-router-dom';
import Footer from './components/footer';
import Header from './components/header';
import Home from './components/home';
import MatchList from './components/matchList';
import MedalWall from './components/medalWall';
import TeamInfo from './components/teamInfo';
import { fetchDashboardData } from './services';

function Message({ children }) {
    return <main className="container page"><p className="message">{children}</p></main>;
}

function App() {
    const [data, setData] = useState(null);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        fetchDashboardData().then(setData).catch((error) => {
            console.error(error);
            setHasError(true);
        });
    }, []);

    const renderTeamPage = (Page) => ({ match }) => {
        const team = data.teams.find(({ id }) => String(id) === match.params.teamId);
        return team
            ? <Page data={data} team={team} />
            : <Message>Team not found. <Link to="/" className="text-link">See all teams</Link></Message>;
    };

    const renderPages = () => (
        <Switch>
            <Route path="/team/:teamId" exact render={renderTeamPage(TeamInfo)} />
            <Route path="/team/:teamId/matches" exact render={renderTeamPage(MatchList)} />
            <Route path="/medals" exact><MedalWall teams={data.teams} /></Route>
            <Route path="*"><Home data={data} /></Route>
        </Switch>
    );

    return (
        <Router>
            <Header data={data} />
            {data ? renderPages() : (
                <Message>{hasError ? 'Could not load the match data. Please reload the page.' : 'Loading matches...'}</Message>
            )}
            <Footer />
        </Router>
    );
}

export default App;
