export const jobs = [
  [
    "Principal Software Engineer",
    "Nov 2026 – Present",
    "I build financial software across the stack. My work spans the APIs that move financial data, the interfaces people use to review it and AI tools for developers.",
    "Financial software · Architecture",
  ],
  [
    "Senior Software Engineer → Lead Software Engineer",
    "Aug 2022 – Nov 2026",
    "As HUB’s first frontend engineer, I set coding and testing standards. In December 2024 I became a lead. I led six engineers on Trade Connect and stayed hands-on with PostgreSQL performance, container deployments and production incidents.",
    "React · PostgreSQL · Docker · MCP",
  ],
  [
    "Software Development Engineer II",
    "Mar – Jul 2022",
    "I improved the Ruby on Rails marketing site, cutting page load time by 30%, and reduced Jenkins build times with npm caching.",
    "Ruby on Rails · Jenkins",
  ],
  [
    "Senior Software Developer → Frontend Team Lead",
    "Nov 2020 – Feb 2022",
    "I became frontend lead in July 2021. I led the migration to Next.js, which lifted click-through rates by 2%, and helped launch a COVID care service in Bengaluru and Mumbai.",
    "React · Next.js · Healthcare",
  ],
  [
    "Software Engineer",
    "Apr 2018 – Oct 2020",
    "I built reporting and service delivery applications for Microsoft, connecting AngularJS and React interfaces to REST APIs and SQL backends. I also trained four new hires.",
    "AngularJS · React · SQL",
  ],
  [
    "Campus Ambassador",
    "Feb 2017 – May 2018",
    "I started out in competitive programming and organized campus hackathons while studying computer engineering at Chitkara University.",
    "Algorithms · Community",
  ],
];
export const skills = [
  [
    "Frontend engineering",
    "React · TypeScript · Next.js · Angular · Module Federation",
    "I built shared controls that teams could try in Storybook and install in their own applications.",
    4,
  ],
  [
    "Backend engineering",
    "Node.js · Java · C# · ASP.NET · REST · WebSockets",
    "For Trade Connect, we pushed trade updates to the browser over WebSockets. With Stage, I used a one-way event stream so users could follow a build in progress.",
    3,
  ],
  [
    "Data and reporting",
    "PostgreSQL · T-SQL · Data pipelines · Power BI",
    "I built workflows that help fund teams compare reported values with expected figures and investigate discrepancies.",
    2,
  ],
  [
    "Cloud and delivery",
    "Azure · Docker · CI/CD · Jenkins · GitHub Actions",
    "I set up delivery pipelines and containerized previews so a demo can run independently of the developer’s laptop.",
    0,
  ],
  [
    "AI developer tools",
    "MCP · Generative AI · Custom agents · bolt.diy",
    "I gave AI coding assistants a way to search our design system and check which inputs a component accepts before generating code.",
    5,
  ],
  [
    "Testing and reliability",
    "Playwright · Jest · React Testing Library · Production monitoring",
    "I established automated testing practices for Trade Connect, where the team reached 80% coverage. I also worked on release pipelines and incident triage.",
    3,
  ],
] as const;
