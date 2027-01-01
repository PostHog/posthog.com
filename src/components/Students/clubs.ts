// The club or org that hosts PostHog on each campus. Used by the ambassador cards on
// /on-campus.
// TODO: re-host the logos on Cloudinary. They load from each club's own site for now.
export const CLUBS: Record<string, { name: string; href: string; logo: string }> = {
    'UC Davis': {
        name: 'AggieWorks',
        href: 'https://aggieworks.org/',
        logo: 'https://framerusercontent.com/images/069YaEKrkXfL5b1b8bKsJ7NI5a4.png',
    },
    'UC San Diego': { name: 'CSES', href: 'https://csesatucsd.com/', logo: 'https://csesatucsd.com/favicon.ico' },
    'UC Irvine': {
        name: 'MAISS',
        href: 'https://www.ucimaiss.com/',
        logo: 'https://www.ucimaiss.com/images/maiss_logo.png',
    },
    'UC Santa Cruz': {
        name: 'PMC',
        href: 'https://productatucsc.org/',
        logo: 'https://productatucsc.org/assets/img/pmc-mark.svg',
    },
    'Cal Poly SLO': { name: 'CodeBox', href: 'https://www.codebox.so/', logo: 'https://www.codebox.so/apple-icon.png' },
}

// University marks, shown under the club logo on the ambassador cards. Each is the square mark
// the university uses as its own site icon.
// TODO: re-host the marks on Cloudinary.
export const CAMPUS_LOGOS: Record<string, string> = {
    'UC Davis': 'https://www.ucdavis.edu/sites/default/files/ucd-favicon5_0.png',
    'UC San Diego': 'https://ucsd.edu/favicon.ico',
    'UC Irvine': 'https://upload.wikimedia.org/wikipedia/commons/8/8f/University_of_California%2C_Irvine_logo.svg',
    'UC Santa Cruz': 'https://www.google.com/s2/favicons?domain=ucsc.edu&sz=256',
    'Cal Poly SLO': 'https://www.calpoly.edu/themes/custom/calpoly_v2/apple-touch-icon.png',
}
