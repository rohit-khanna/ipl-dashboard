import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getTeamCode, getTeamStyle } from '../../teams';

export default function TeamNav({ teams, currentNames, selectedId, query }) {
    const navRef = useRef();

    // On a phone the row scrolls, so bring the selected team into view.
    useEffect(() => {
        const nav = navRef.current;
        nav.scrollLeft = nav.querySelector('[aria-current]').offsetLeft;
    }, [selectedId]);

    const isFormer = ({ name }) => !currentNames.has(name);
    const orderedTeams = [...teams].sort((a, b) => isFormer(a) - isFormer(b) || a.name.localeCompare(b.name));

    return (
        <nav className="team-nav" aria-label="Teams" ref={navRef}>
            {orderedTeams.map((team) => (
                <Link
                    key={team.id}
                    to={query ? `/team/${team.id}/matches?${query}` : `/team/${team.id}`}
                    className={isFormer(team) ? 'former' : ''}
                    style={getTeamStyle(team.name)}
                    aria-label={team.name}
                    aria-current={team.id === selectedId ? 'page' : undefined}
                    title={team.name}
                >
                    {getTeamCode(team.name)}
                </Link>
            ))}
        </nav>
    );
}
