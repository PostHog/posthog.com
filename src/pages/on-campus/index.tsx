import React from 'react'
import StudentProgram from 'components/Students/StudentProgram'

// Canonical, prerendered /on-campus page (/students redirects here). Like /startups, this must be a real static page
// with a crawlable text H1 so search engines can index it.
export default function OnCampus(): JSX.Element {
    return <StudentProgram />
}
