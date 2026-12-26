export const projects = [
  {
    name: "Stage",
    description:
      "Sales teams can turn a plain-English brief into a working customer demo.",
    tech: "bolt.diy · Node.js · Docker · MCP",
    problem:
      "A prospect wants to see how their team would review a fund. A generic demo misses the details, and a custom app takes engineering time.",
    role: "I adapted bolt.diy to generate an app from a written brief. I connected the generator to our component library, streamed progress to the browser and ran each preview in a Docker container.",
    result:
      "The person running the demo can try the workflow and ask for changes in plain English, right down to adding a filter for funds that need review.",
  },
  {
    name: "Performance Reporting",
    description:
      "Reviewers can trace a portfolio return back to its records before signing off.",
    tech: "React · AG Grid · REST APIs",
    problem:
      "Before approving a report, a reviewer needs to answer two questions. Which records explain this return? Which version am I approving?",
    role: "I built the report history, drill-down views and approval flow. I used server-side filtering so the grid could request just the records a reviewer wanted to inspect.",
    result:
      "Reviewers can investigate a figure, compare report versions and check prior approvals without leaving the reporting tool.",
  },
  {
    name: "NAV Oversight",
    description:
      "Fund teams can spot differences in net asset value and investigate the figures behind them.",
    tech: "Fund data · Validation · Exception review",
    problem:
      "When a fund’s reported net asset value (NAV) differs from what the team expects, reviewers need to find the source of the discrepancy before signing off.",
    role: "I built the screens that flag discrepancies and show the underlying figures. I also helped onboard customers whose funds had different data formats and review requirements.",
    result:
      "Reviewers can start with the exceptions, open a fund and inspect the numbers that triggered the flag.",
  },
  {
    name: "Trade Connect",
    description:
      "I led six engineers on a trading platform with live screen updates in under 200 ms.",
    tech: "React · WebSockets · Automated testing",
    problem:
      "Traders were tracking thousands of trades a day. They needed to see status changes as they happened without refreshing the page and losing their place.",
    role: "I led a team of six engineers building the trading interface. We used WebSockets to push changes to React as they arrived. I set testing standards so the team could check that new releases preserved those live updates.",
    result:
      "The interface updated in under 200 milliseconds. Automated tests covered 80% of the application.",
  },
  {
    name: "HUB Design System",
    description:
      "At least five teams adopted the library and cut UI development effort per feature by 35%.",
    tech: "Material UI · Storybook · npm",
    problem:
      "Several teams were building similar controls for different products. Each team had to decide how a control should look and behave.",
    role: "I built a shared library on top of Material UI and published it as an internal npm package. I documented the controls in Storybook so engineers could try them before writing code.",
    result:
      "At least five product teams adopted the library. Reusing the controls reduced UI development effort per feature by 35%.",
  },
  {
    name: "Component MCP",
    description:
      "Coding assistants can find the same UI components our engineers use.",
    tech: "Model Context Protocol (MCP) · AI developer tools",
    problem:
      "Our engineers could browse the design system in Storybook. An AI coding assistant had no equivalent way to check which controls existed or what inputs they accepted.",
    role: "I built a Model Context Protocol server that lets an assistant search the internal library and fetch the definitions of matching components.",
    result:
      "When an engineer asks for a filterable table, the assistant can look up the existing grid and filter controls before it generates the screen.",
  },
];
export const flows = [
  {
    fault: "Disconnect component library",
    at: 2,
    error: [
      "Component lookup failed",
      "The generator cannot verify which components are available. Restore the MCP connection before generating the app.",
      "MCP unavailable\nGeneration paused",
    ],
    steps: [
      [
        "Brief",
        "Describe a demo",
        "A sales specialist describes a screen in plain language. The prompt includes sample data so the demo can run without a customer connection.",
        "“Show a fund review queue with a filter for exceptions.”",
      ],
      [
        "API",
        "Start a generation job",
        "A Node.js service accepts the brief and opens an event stream. The browser can show progress while the app is being built.",
        "POST /demos → 202\nstream → planning",
      ],
      [
        "MCP",
        "Find reusable components",
        "The agent asks a Model Context Protocol server for components matching the screen. It retrieves the props it needs to connect the filter to the grid.",
        'search("filter", "table")\n→ Select, DataGrid',
      ],
      [
        "Generator",
        "Assemble the application",
        "The model writes React code using the component definitions and a local fixture. The generator sends file updates to the preview environment.",
        "src/App.tsx\nsrc/funds.json\nstream → building",
      ],
      [
        "Preview",
        "Run the demo",
        "A container starts the application. The sales specialist can show the filtered queue or ask for another change.",
        "Preview ready · Exception filter on\nAtlas Fund     Review\n2 approved funds hidden",
      ],
    ],
  },
  {
    fault: "Use an outdated report version",
    at: 3,
    error: [
      "Sign-off blocked",
      "The report changed after the reviewer opened it. Reload the current version and review the revised figures before signing.",
      "409 Conflict\nrequested v3 · current v4",
    ],
    steps: [
      [
        "Portal",
        "Open the reporting app",
        "The host loads the reporting micro-frontend. The reviewer chooses a portfolio and a period.",
        "Atlas Fund · November\nModule → reporting",
      ],
      [
        "API",
        "Request report data",
        "The browser passes the selected fund and period to the reporting API. The server scopes the request to the reviewer’s allowed funds.",
        "GET /reports?fund=atlas&month=11\n→ report v4",
      ],
      [
        "Database",
        "Read the saved figures",
        "This simplified example uses a period with no cash flows. A move from 100 to 104 produces a 4% return.",
        "Opening 100 · Closing 104\nReturn = (104 / 100) − 1 = 4%",
      ],
      [
        "Review",
        "Check the version",
        "The reviewer inspects the figures. The service checks that the version being approved still matches the latest saved version.",
        "requested v4 · current v4\nVersion check passed",
      ],
      [
        "History",
        "Record sign-off",
        "The service records the approval against this specific version so later reviews can distinguish it from a revised report.",
        "Atlas Fund · v4\nNovember · 4%\nStatus → Signed off",
      ],
    ],
  },
  {
    fault: "Introduce a NAV discrepancy",
    at: 3,
    error: [
      "Route to exception review",
      "The reported NAV exceeds the calculated value by $0.20 per unit. The difference exceeds the sample tolerance, so the fund needs manual review.",
      "Expected $10.00 · Reported $10.20\nDifference $0.20 → Review",
    ],
    steps: [
      [
        "Ingestion",
        "Receive fund data",
        "The ingestion service receives a valuation file with the assets, liabilities and outstanding units for one fund.",
        "Atlas Fund\nAssets $1,050,000\nLiabilities $50,000",
      ],
      [
        "Validation",
        "Validate the inputs",
        "Check the fund, valuation date and currency, then verify that the number of outstanding units is positive.",
        "USD · 100,000 units\nRequired fields present",
      ],
      [
        "Calculation",
        "Compute NAV per unit",
        "Subtract liabilities from assets and divide the result by outstanding units.",
        "($1,050,000 − $50,000) / 100,000\n= $10.00 per unit",
      ],
      [
        "Comparison",
        "Check the tolerance",
        "Compare the calculated value with the reported NAV. This example flags a difference greater than one cent per unit.",
        "Expected $10.00 · Reported $10.00\nDifference $0.00 ≤ $0.01",
      ],
      [
        "Oversight",
        "Show the result",
        "The oversight screen displays a match. The reviewer can inspect the inputs before deciding whether to sign off.",
        "Atlas Fund · Matched\nReady for review",
      ],
    ],
  },
];
