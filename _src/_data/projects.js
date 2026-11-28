// projects.js
//
// Single source of truth for the project cards shown in two places:
//   - Home page (_src/index.html): "Case Studies" (large cards with stats) and
//     "Work Collections" (small cards)
//   - "Selected work" list at the bottom of every case study (_src/_includes/worklist.html),
//     which hides the page you're on via `excludePage`
//
// Order here = display order. To add a project, add one entry.
//
// Fields:
//   slug       URL segment and excludePage key → /work/<slug>
//   group      'caseStudy' (big card on home) or 'collection' (small card on home)
//   theme      Card color theme class suffix → .theme-<theme> (see settings/color.scss)
//   image      Card image path (passed to the responsiveImage shortcode)
//   home       Copy for the home page card: alt, title (HTML ok), description, stats (HTML ok,
//              case studies only)
//   worklist   Copy for the "Selected work" card: alt, title (HTML ok), description

module.exports = [
    {
        slug: 'leia',
        group: 'caseStudy',
        theme: 'leia',
        image: '/assets/leia/leia_wallpaper_gradients.jpg',
        home: {
            alt: 'Leia art direction',
            title: 'Leia 3D<br>Design System',
            description:
                "Building foundational design infrastructure for the world's first AI powered 3D Lightfield tablet.",
            stats: [
                '0<span class="halfspace left">→</span>1 design system for 3D displays',
                '10+ apps shipped for product launch',
                '75% faster design-to-development',
                '50+ designers and engineers adopted',
            ],
        },
        worklist: {
            alt: 'Leia 3D Lightfield display wallpaper',
            title: 'Leia 3D<br>Design System',
            description:
                "Building foundational design infrastructure for the world's first AI powered 3D Lightfield tablet.",
        },
    },
    {
        slug: 'apple',
        group: 'caseStudy',
        theme: 'apple',
        image: '/assets/apple/apple_component.png',
        home: {
            alt: 'apple.com UI component screenshot',
            title: 'Apple',
            description: 'Architecting scalable design systems infrastructure for apple.com',
            stats: ['20+ Product teams supported', 'Millions of daily visitors served'],
        },
        worklist: {
            alt: 'apple.com UI component',
            title: 'Apple',
            description: 'Architecting scalable design systems infrastructure for apple.com',
        },
    },
    {
        slug: 'google-beam',
        group: 'caseStudy',
        theme: 'beam',
        image: '/assets/google/google_beam_overview.jpg',
        home: {
            alt: 'Google Beam',
            title: 'Google<br>Beam',
            description: 'Design for 3D video communication through high-fidelity prototyping.',
            stats: [
                '0<span class="halfspace left">–</span>1 Natural scale design system',
                'Cross-functional Workflow tooling',
                'Multiple Product pivots supported',
                'On-time Early access delivery',
            ],
        },
        worklist: {
            alt: 'Google Beam product shot',
            title: 'Google Beam',
            description:
                'Building a design system for emerging 3D video communication technology',
        },
    },
    {
        slug: 'motion',
        group: 'collection',
        theme: 'motion',
        image: '/assets/motion/scotiabank_arena_logo_animation.gif',
        home: {
            alt: 'Scotiabank Arena motion logo',
            title: 'Motion design frameworks',
            description:
                'Motion graphics systems and brand campaigns for mediums ranging from mobile campaigns to stadium graphics.',
        },
        worklist: {
            alt: 'Scotiabank Arena animated logo',
            title: 'Motion design frameworks',
            description:
                'Motion graphics systems and brand campaigns for mediums ranging from mobile campaigns to stadium graphics.',
        },
    },
    {
        slug: 'branding',
        group: 'collection',
        theme: 'brand',
        image: '/assets/brand/vesca/vesca_packaging_retail_2.jpg',
        home: {
            alt: 'Vesca packaging',
            title: 'Brand identity systems',
            description:
                'Brand identity, packaging, and art direction for consumer beauty brands',
        },
        worklist: {
            alt: 'Vesca beauty product packaging',
            title: 'Brand identity systems',
            description:
                'Brand identity, packaging, and art direction for consumer beauty brands',
        },
    },
];
