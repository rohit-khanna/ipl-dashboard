import React, { useEffect } from 'react';
import { getTeamCode, getTeamStyle } from '../../teams';
import { RESULT_LABELS } from '../../utils';
import './common.scss';

export function usePageTitle(title) {
    useEffect(() => { document.title = title ? `${title} | IPL Dashboard` : 'IPL Dashboard'; }, [title]);
}

export function TeamBadge({ name }) {
    return (
        <span className="team-badge team-colors" style={getTeamStyle(name)} aria-hidden="true">
            {getTeamCode(name)}
        </span>
    );
}

export function ResultMark({ result }) {
    return (
        <span className={`result-mark result-${result}`} title={RESULT_LABELS[result]}>{result}</span>
    );
}
