// Test case definitions — used by scripts and utilities.
// Each entry follows the 3-layer POM pattern.
//
// Structure:
//   id:        Unique test case ID (e.g. "AUTH-01")
//   title:     Human-readable test name
//   priority:  P0 / P1 / P2
//   tags:      ["@smoke", "@regression", "@baseline"]
//   area:      Feature area (e.g. "Authentication")
//   page:      Page object class name
//   action:    Action class / flow name
//   steps:     Array of step descriptions
//   expected:  Expected result

const testCases = [
  // ─── Authentication ────────────────────────────────────────
  {
    id: "AUTH-01",
    title: "Login with valid credentials",
    priority: "P0",
    tags: ["@smoke", "@regression", "@baseline"],
    area: "Authentication",
    page: "LoginPage",
    action: "LoginActions",
    steps: [
      "Navigate to login page",
      "Enter valid email and password",
      "Click sign-in button",
      "Wait for dashboard to load",
    ],
    expected: "User is redirected to the dashboard and sees their profile",
  },

  // ─── Navigation ────────────────────────────────────────────
  {
    id: "NAV-01",
    title: "Navigate through main menu sections",
    priority: "P1",
    tags: ["@regression"],
    area: "Navigation",
    page: "DashboardPage",
    action: "NavigationActions",
    steps: [
      "Login with valid credentials",
      "Click each main navigation item",
      "Verify each section loads correctly",
    ],
    expected: "Each navigation item loads the corresponding section",
  },
];

module.exports = testCases;
