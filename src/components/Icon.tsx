const icons = {
    about: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
    experience: 'M3 7h18v13H3zM8 7V4h8v3M3 12q9 4 18 0M12 13v3',
    projects: 'M2 6q0-1 1-1h6l3 3h9q1 0 1 1v10q0 1-1 1H3q-1 0-1-1z',
    tech: 'm7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
    contact: 'M3 5h18v14H3zM3 6l9 7 9-7',
    github: 'M9 21v-3c-4 1-4-2-6-2m12 5v-4c0-1-.3-1.5-1-2 4-.5 6-2 6-6 0-1-.5-2-1.5-3 .3-1 .3-2 0-3-1 0-2.5.5-4 1.5a12 12 0 0 0-5 0C8 3.5 6.5 3 5.5 3c-.3 1-.3 2 0 3C4.5 7 4 8 4 9c0 4 2 5.5 6 6-.7.5-1 1-1 2v2',
    lang: 'M2 6h12M8 3v3m3 0c0 5-4 9-8 10M5 9l5 5m1 7 5-12 5 12m-8-4h6',
    help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3h.1',
    clear: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
    terminal: 'm4 5 7 7-7 7m9-1h8',
    enter: 'M20 5v10H4m5-5-5 5 5 5',
    globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2Q3 12 12 22Q21 12 12 2Z',
    menu: 'M4 5h16M4 12h16M4 19h16',
}
export function Icon({ name }: { name: keyof typeof icons }) {
    return (
        <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d={icons[name]} />
        </svg>
    )
}
