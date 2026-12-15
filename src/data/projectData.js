
export const projects = [
  {
    id: 'ecotrack',
    number: '01',
    title: 'EcoTrack',
    category: 'Full Stack Development',

    tagline: 'Making sustainability measurable and meaningful.',

    description:
      'A carbon footprint and sustainability platform that helps individuals understand their environmental impact through activity tracking, analytics, and sustainability insights.',

    technologies: [
      'React',
      'Tailwind CSS',
      'Node.js',
      'Express.js',
      'MySQL',
      'JWT',
      'Recharts',
    ],

    github: 'https://github.com/TreesandPlants/EcoTrack',
    demo: 'https://ecotrack-frontend-ohx2.onrender.com',

    // Add your actual screenshots here when ready.
    screenshots: [
        {
            src: 'images/projects/ecotrack/dashboard.png',
            alt: 'EcoTrack dashboard',
            caption: 'Environmental impact dashboard',
        },
        {
            src: 'images/projects/ecotrack/analytics.png',
            alt: 'EcoTrack analytics',
            caption: 'Carbon footprint analytics',
        },
        {
            src: 'images/projects/ecotrack/activity.png',
            alt: 'Ecotrack activity',
            caption: 'Carbon Footprint Calculator',
        },
        {
            src: 'images/projects/ecotrack/cover.png',
            alt: 'EcoTrack cover page',
            caption: 'Carbon footprint platform',
        },
    ],

    // Add the video path when your demonstration video is ready.
    demoVideo: null,

    problemStatement:
      'People often find it difficult to understand how everyday activities contribute to their carbon footprint. Without accessible tracking and meaningful feedback, it can be challenging to identify opportunities for more sustainable choices.',

    solution:
      'EcoTrack provides a digital platform for recording activities, understanding environmental impact, and exploring sustainability insights through an interactive interface.',

    keyFeatures: [
      'Carbon footprint calculation and activity tracking',
      'Visual analytics and impact summaries',
      'User accounts and personalized experiences',
      'Sustainability insights and learning',
    ],

    developmentJourney:
      'Built using React and Tailwind CSS on the frontend, with a Node.js and Express.js backend connected to a MySQL database. JWT is used for authentication, while Recharts supports data visualization.',

    futureScope: [
      'Expand personalized sustainability recommendations.',
      'Develop EcoLens for AI-assisted impact estimation and verification.',
      'Extend the eco-friendly planner experience across web and mobile.',
      'Introduce additional environmental learning and engagement features.',
    ],
  },
]
