export const projects = [
  {
    name: "Stage",
    description: "A demo app builder for people who don’t write code.",
    tech: "bolt.diy · Node.js · Docker · MCP",
    problem:
      "A sales conversation often needs a working example of a specific customer workflow. Building a new application for every demo takes engineering time.",
    role: "I customized bolt.diy so non-technical teammates can describe an app in plain language. The generator can look up shared components through MCP, stream progress back to the browser and launch a containerized preview.",
    result:
      "The person preparing the demo can try the app, describe changes and show the result to a potential customer.",
  },
  {
    name: "Performance Reporting",
    description: "Review investment performance and track report sign-offs.",
    tech: "Reporting · Data grids · APIs",
    problem:
      "A reviewer needs to move from a portfolio return to the supporting records and know which report version they are reviewing.",
    role: "I built workflows for filtering data, inspecting report details and signing off on reports. Server-side queries bring the relevant records into the grid, and report history keeps prior versions accessible.",
    result:
      "Reviewers can investigate a number and check its sign-off history in the same application.",
  },
  {
    name: "NAV Oversight",
    description: "Investigate differences in net asset value before sign-off.",
    tech: "Fintech · Data validation · Workflows",
    problem:
      "Fund operations teams need to see where a reported net asset value differs from expectations and which figures require review.",
    role: "I built NAV oversight workflows and helped onboard customers with different fund data and review requirements.",
    result:
      "Teams can focus on discrepancies and inspect the figures behind each exception.",
  },
  {
    name: "Trade Connect",
    description: "Real-time trading with UI updates under 200 ms.",
    tech: "React · WebSockets · Testing",
    problem:
      "Traders needed to follow thousands of trades a day. A page refresh would interrupt their work, and even a short delay could leave the screen behind the market.",
    role: "I led six engineers building a React trading interface. We used WebSockets to push changes to the browser as they happened. I also established the frontend testing standards for the product.",
    result:
      "UI updates took less than 200 ms, and automated tests covered 80% of the application.",
  },
  {
    name: "HUB Design System",
    description:
      "A shared component library used by at least five product teams.",
    tech: "Material UI · Storybook · npm",
    problem:
      "As product teams shipped independently, each team had to decide how to build familiar controls and keep them consistent across products.",
    role: "I built a library on top of Material UI, documented the components in Storybook, and published them as an internal npm package. Teams could inspect a working component before adding it to a feature.",
    result:
      "At least five teams adopted the library. Reusing components reduced UI development effort per feature by 35%.",
  },
  {
    name: "Component MCP",
    description:
      "Helping AI coding tools find and reuse existing UI components.",
    tech: "MCP · Developer tools · AI",
    problem:
      "A component library only saves time when engineers can find what they need. Coding assistants face the same problem when they lack context about internal packages.",
    role: "I built a Model Context Protocol server for the HUB component library. It gives coding assistants a way to discover the components that are already available and use them when generating interfaces.",
    result:
      "Engineers can look up components from their coding workflow, making it easier for new team members to follow the same UI conventions.",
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
