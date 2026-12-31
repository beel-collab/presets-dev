import type { ComponentDocs } from "./types";

export const analytics: ComponentDocs = {
  name: "analytics",
  whenToUse: ["A page about a website or a shop, when people look for the reason behind a number: who, from where, on which page."],
  whenNotToUse: [
    "The first page after signing in, with a few numbers and a list. Use the dashboard.",
    "A few numbers split by one thing, such as by shop. Use the metric explorer.",
    "Tables that people build themselves from rows and columns. Use the pivot table.",
  ],
  examples: [{ title: "Analytics", description: "Choose the period, press a name in any chart to filter, or drag over days in the chart on top.", file: "examples/analytics/basic.tsx" }],
  parts: [
    {
      name: "Analytics",
      description: "The whole page.",
      props: [
        { name: "site", type: "string", description: "The name of your company or website. It names the logo." },
        { name: "newestDay", type: "string", description: 'The newest day that is complete, such as "2026-12-20". All days on the page count back from it.' },
        { name: "load", type: "(query: Query) => Promise<Report>", description: "Gets the numbers for the chosen days and filters. Throw an error when it fails: the page says so, with a button to try again." },
        { name: "first", type: "Report", description: "The report for the first view, without filters. Load it on the server. Without it, the page starts with gray shapes." },
        { name: "links, bottomLinks, logo, current", type: "SidebarLayout props", description: "The menu on the left and the href of this page. Without links there is no menu, for a page that already stands inside your own frame." },
        { name: "user, accountLinks, onSignOut", type: "SidebarLayout props", description: "The account at the bottom of the menu." },
      ],
    },
    { name: "makeReport", description: "Counts a list of visits into a report, without React. In analytics-report.ts. Use it to check that your server gives the same numbers." },
    { name: "AnalyticsSources, AnalyticsRing, AnalyticsTiles, AnalyticsWeek", description: "The charts whose parts people can press: columns by day, a ring, boxes by size, and times of day by weekday. In analytics-charts.tsx. The way to an order is the funnel chart." },
    { name: "MetricChart", description: "The chart with the days to drag over. It is the one from the metric explorer." },
  ],
  keyboard: [
    { keys: "Up / Down arrow, Home, End", action: "Go through the rows of a list. Tab goes to the next list." },
    { keys: "Tab", action: "Goes through the names of the charts." },
    { keys: "Enter or Space", action: "Filters the page by the name or the row. The same key takes the filter away." },
    { keys: "Left / Right arrow", action: "In the chart, they go through the days. With Shift, they choose several days." },
    { keys: "Esc", action: "In the chart, it shows all days again. In the full list, it clears the search and then closes it." },
  ],
  accessibility: [
    "Rows, the names beside the charts, the countries and the times of day are buttons that say if they are pressed. Each filter is a button that says what it removes.",
    "After a filter is removed, the focus goes to the next one. After the last one, it goes to the bar with the filters.",
    "How many visits are left is announced after every filter.",
    "A change is green or red, and also has an arrow and the word up or down, so color is never the only sign.",
    "The charts over time can be read day by day with the keys, and the same numbers are in a table for screen readers.",
  ],
  aiNotes: [
    "Show it as the whole page: return <Analytics … /> with its props from the route. It already has a <main> and an h1. Pass links for the menu on the left, and leave them out inside a SidebarLayout of your own.",
    "The metrics, the currency, the language and the lengths of time are at the end of analytics-report.ts. Change them to what your website counts. firstQuery there is what the page shows first, so load it on your server and pass the report as first.",
    "A chart or list ignores its own filter: with the filter Norway, the chart of countries still has all countries. Values in one list mean or, different lists mean and. Your server has to do the same. makeReport shows how.",
    "The charts for sources, devices, countries and times show orders while Visits with an order is open, because shares do not add up.",
    "The steps to an order and the names of the times of day are settings in analytics-report.ts too. A step is a page of your website. Somebody who ordered counts for every step before.",
    "Five sources have a color of their own, in the order of the first report. All others are one more part, and pressing it opens the full list.",
    "The page counts visits, because visits of several days can be added up. The number of different people cannot. If you want people, your server has to count them for every query.",
    "`days` needs twice as many days as the longest choice (168), since every period is compared with the one before it.",
    "Revenue is in whole cents. Only `metrics` divides it by 100, for showing.",
    "Filters are lost when the page reloads. To share a view, keep `range` and `filters` in the address of the page.",
  ],
  related: ["sidebar", "metric-explorer", "dashboard", "bar-chart", "funnel-chart", "pivot-table"],
};
