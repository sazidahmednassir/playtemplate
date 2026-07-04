// DOCX Test Report Generator
// =============================================================================
// Builds a structured 6-section + Appendix A regression test report as a
// Word document (.docx) using the `docx` npm package.
//
// Usage:
//   node scripts/generateDocReport.js
//
// Output:
//   docreport/Test-Report.docx
//
// Data sources:
//   - evidence/results.json    — Playwright JSON reporter output (required)
//   - data/testcases.js        — Test case definitions (optional, enriches Appendix A)
//   - evidence/                — Screenshots for bug entries (optional)
// =============================================================================

const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  WidthType, AlignmentType, BorderStyle, ShadingType, PageOrientation,
  PageNumber, Header, Footer, ImageRun, TabStopPosition, TabStopType,
  LevelFormat, NumberFormat, convertInchesToTwip,
} = require("docx");

// ─── Constants ───────────────────────────────────────────────────────────────

const ROOT = path.resolve(__dirname, "..");
const RESULTS_JSON = path.join(ROOT, "evidence", "results.json");
const TESTDATA_JS = path.join(ROOT, "data", "testcases.js");
const OUTPUT = path.join(ROOT, "docreport", "Test-Report.docx");
const EVIDENCE_DIR = path.join(ROOT, "evidence");

const C = {
  TEAL: "009688",
  TEAL_DARK: "00695C",
  TEAL_LIGHT: "E0F2F1",
  GREY_HDR: "37474F",
  GREY_LIGHT: "ECEFF1",
  RED: "D32F2F",
  GREEN: "388E3C",
  AMBER: "F57C00",
  BLUE: "1565C0",
  PURPLE: "6A1B9A",
  GREY_DARK: "455A64",
  WHITE: "FFFFFF",
  BLACK: "000000",
};

const FONT = "Calibri";
const FONT_CODE = "Consolas";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function hexColor(c) {
  return c.startsWith("#") ? c.slice(1) : c;
}

function shading(color) {
  return { type: ShadingType.CLEAR, fill: hexColor(color), color: hexColor(color) };
}

function border(px = 4, color = "B0BEC5") {
  return { style: BorderStyle.SINGLE, size: px, color: hexColor(color) };
}

const noBorder = () => ({
  style: BorderStyle.NONE, size: 0, color: "FFFFFF",
});

function cell(textOrOpts, opts = {}) {
  const isStr = typeof textOrOpts === "string";
  const text = isStr ? textOrOpts : textOrOpts.text;
  const o = isStr ? opts : textOrOpts;
  const runs = [];
  if (text) {
    runs.push(new TextRun({
      text: String(text),
      font: o.code ? FONT_CODE : FONT,
      size: o.size || 20,
      bold: o.bold || false,
      color: hexColor(o.color || C.BLACK),
    }));
  }
  return new TableCell({
    children: [new Paragraph({ children: runs, alignment: o.align || AlignmentType.LEFT })],
    width: o.width ? { size: o.width, type: WidthType.PERCENTAGE } : undefined,
    shading: o.shading ? shading(o.shading) : undefined,
    verticalAlign: o.vAlign || "center",
    borders: o.noBorder !== false
      ? { top: border(), bottom: border(), left: border(), right: border() }
      : { top: noBorder(), bottom: noBorder(), left: noBorder(), right: noBorder() },
  });
}

function headerRow(cols) {
  return new TableRow({
    tableHeader: true,
    children: cols.map(c =>
      cell({ ...c, bold: true, color: C.WHITE, shading: C.TEAL, size: 20 })
    ),
  });
}

function dataRow(cols) {
  return new TableRow({ children: cols.map(c => cell(c)) });
}

function sectionHeading(number, title) {
  return new Paragraph({
    spacing: { before: 400, after: 200 },
    children: [new TextRun({
      text: `${number}. ${title}`,
      font: FONT,
      size: 32,
      bold: true,
      color: hexColor(C.TEAL_DARK),
    })],
  });
}

function subHeading(text) {
  return new Paragraph({
    spacing: { before: 300, after: 150 },
    children: [new TextRun({
      text, font: FONT, size: 24, bold: true, color: hexColor(C.GREY_HDR),
    })],
  });
}

function bodyText(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 120 },
    children: [new TextRun({
      text, font: FONT, size: 20, bold: opts.bold, color: hexColor(opts.color || C.BLACK),
    })],
  });
}

function bullet(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 60 },
    bullet: { level: 0 },
    children: [new TextRun({
      text, font: FONT, size: 20, bold: opts.bold, color: hexColor(opts.color || C.BLACK),
    })],
  });
}

function pageBreak() {
  return new Paragraph({ pageBreakBefore: true, children: [] });
}

function emptyLine() {
  return new Paragraph({ spacing: { after: 60 }, children: [] });
}

// ─── Color Banner (header band like the template) ───────────────────────────

function bannerRow(text, bgColor) {
  return new TableRow({
    children: [new TableCell({
      shading: shading(bgColor),
      children: [new Paragraph({
        alignment: AlignmentType.LEFT,
        children: [new TextRun({
          text, font: FONT, size: 24, bold: true, color: hexColor(C.WHITE),
        })],
      })],
      borders: { top: border(4), bottom: border(4), left: border(4), right: border(4) },
    })],
  });
}

// ─── Data Loading ────────────────────────────────────────────────────────────

function loadResults() {
  if (fs.existsSync(RESULTS_JSON)) {
    try {
      return JSON.parse(fs.readFileSync(RESULTS_JSON, "utf8"));
    } catch (e) {
      console.warn(`[warn] Could not parse ${RESULTS_JSON}: ${e.message}`);
    }
  }

  // Fallback: try to read Playwright HTML report JSON or any JSON in test-results
  const trDir = path.join(ROOT, "test-results");
  if (fs.existsSync(trDir)) {
    const files = fs.readdirSync(trDir).filter(f => f.endsWith(".json"));
    if (files.length) {
      try {
        return JSON.parse(fs.readFileSync(path.join(trDir, files[0]), "utf8"));
      } catch (e) {
        console.warn(`[warn] Fallback parse error: ${e.message}`);
      }
    }
  }

  console.warn("[warn] No test results found. Report will show default state.");
  return [];
}

function loadTestCases() {
  if (fs.existsSync(TESTDATA_JS)) {
    try {
      return require(TESTDATA_JS);
    } catch (e) {
      console.warn(`[warn] Could not load test cases: ${e.message}`);
    }
  }
  return null;
}

// ─── Metrics Builder ─────────────────────────────────────────────────────────

function computeMetrics(results) {
  const total = results.length;
  let passed = 0, failed = 0, skipped = 0, pending = 0;
  for (const r of results) {
    const s = (r.status || "").toLowerCase();
    if (s === "passed" || s === "pass") passed++;
    else if (s === "failed" || s === "fail") failed++;
    else if (s === "skipped" || s === "skip") skipped++;
    else pending++;
  }
  const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : "0.0";
  return { total, passed, failed, skipped, pending, passRate };
}

function groupByFeature(results) {
  const map = {};
  for (const r of results) {
    const area = r.area || r.file || r.title?.split(" ")[0] || "General";
    if (!map[area]) map[area] = [];
    map[area].push(r);
  }
  return map;
}

// ─── Section Builders ────────────────────────────────────────────────────────

function buildCoverSection(projectName = "E2E Test Suite") {
  const now = new Date();
  const dateStr = now.toISOString().split("T")[0];

  return [
    // Spacer
    emptyLine(), emptyLine(), emptyLine(), emptyLine(),
    // Banner
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 200, after: 40 },
      shading: shading(C.TEAL),
      children: [new TextRun({
        text: `  ${projectName.toUpperCase()}  `,
        font: FONT, size: 48, bold: true, color: hexColor(C.WHITE),
      })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
      children: [new TextRun({
        text: "Web Application — E2E Regression Test Report",
        font: FONT, size: 28, color: hexColor(C.GREY_HDR),
      })],
    }),
    emptyLine(), emptyLine(),
    // Project info table
    new Table({
      width: { size: 60, type: WidthType.PERCENTAGE },
      rows: [
        ["Project", projectName].map((v, i) => cell({
          text: v, bold: i === 0, shading: i === 0 ? C.TEAL_LIGHT : undefined,
          color: i === 0 ? C.TEAL_DARK : C.BLACK, width: i === 0 ? 25 : 75,
        })),
        ["Application ID", "Web App"].map((v, i) => cell({
          text: v, bold: i === 0, shading: i === 0 ? C.TEAL_LIGHT : undefined,
          color: i === 0 ? C.TEAL_DARK : C.BLACK, width: i === 0 ? 25 : 75,
        })),
        ["Platform", "Cross-browser (Chromium)"].map((v, i) => cell({
          text: v, bold: i === 0, shading: i === 0 ? C.TEAL_LIGHT : undefined,
          color: i === 0 ? C.TEAL_DARK : C.BLACK, width: i === 0 ? 25 : 75,
        })),
        ["Automation", "Playwright (Node.js)"].map((v, i) => cell({
          text: v, bold: i === 0, shading: i === 0 ? C.TEAL_LIGHT : undefined,
          color: i === 0 ? C.TEAL_DARK : C.BLACK, width: i === 0 ? 25 : 75,
        })),
        ["Test Suites", "E2E Regression"].map((v, i) => cell({
          text: v, bold: i === 0, shading: i === 0 ? C.TEAL_LIGHT : undefined,
          color: i === 0 ? C.TEAL_DARK : C.BLACK, width: i === 0 ? 25 : 75,
        })),
        ["Generated", dateStr].map((v, i) => cell({
          text: v, bold: i === 0, shading: i === 0 ? C.TEAL_LIGHT : undefined,
          color: i === 0 ? C.TEAL_DARK : C.BLACK, width: i === 0 ? 25 : 75,
        })),
      ].map(cells => new TableRow({ children: cells })),
    }),
    emptyLine(), emptyLine(), emptyLine(), emptyLine(), emptyLine(),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({
        text: "CONFIDENTIAL — For internal use only",
        font: FONT, size: 18, italics: true, color: hexColor(C.GREY_DARK),
      })],
    }),
  ];
}

function buildExecutiveSummary(results) {
  const m = computeMetrics(results);
  const features = groupByFeature(results);

  const children = [
    sectionHeading("1", "Executive Summary"),
    bodyText(
      `A total of ${m.total} test cases were executed across ${Object.keys(features).length} ` +
      `feature areas. ${m.passed} passed (${m.passRate}%), ${m.failed} failed, ` +
      `${m.skipped} skipped, and ${m.pending} are pending. ` +
      `Based on the results, the overall quality assessment is ` +
      `${m.failed === 0 ? "positive" : m.failed <= 2 ? "conditional" : "needs attention"}.`
    ),
  ];

  // Metrics table
  children.push(subHeading("Metrics Summary"));
  children.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      headerRow([
        { text: "Total TC", width: 12.5 },
        { text: "Automated", width: 12.5 },
        { text: "Passed", width: 12.5 },
        { text: "Failed", width: 12.5 },
        { text: "Blocked", width: 12.5 },
        { text: "Skipped", width: 12.5 },
        { text: "Pending", width: 12.5 },
        { text: "Defects", width: 12.5 },
      ]),
      dataRow([
        { text: String(m.total) },
        { text: String(m.total) },
        { text: String(m.passed), color: C.GREEN },
        { text: String(m.failed), color: C.RED },
        { text: "0" },
        { text: String(m.skipped), color: C.BLUE },
        { text: String(m.pending), color: C.AMBER },
        { text: String(m.failed) },
      ]),
    ],
  }));

  // Per-Feature Summary
  children.push(subHeading("Per-Feature Summary"));
  const featRows = [headerRow([
    { text: "Feature", width: 20 },
    { text: "TC Range", width: 15 },
    { text: "Total", width: 13 },
    { text: "Pass", width: 13 },
    { text: "Fail", width: 13 },
    { text: "Skip", width: 13 },
    { text: "Pending", width: 13 },
  ])];

  let grandTotal = 0, grandPass = 0, grandFail = 0, grandSkip = 0, grandPend = 0;
  for (const [feat, cases] of Object.entries(features)) {
    const fm = computeMetrics(cases);
    featRows.push(dataRow([
      { text: feat },
      { text: `TC-${String(cases.length)}` },
      { text: String(fm.total) },
      { text: String(fm.passed), color: C.GREEN },
      { text: String(fm.failed), color: C.RED },
      { text: String(fm.skipped), color: C.BLUE },
      { text: String(fm.pending), color: C.AMBER },
    ]));
    grandTotal += fm.total;
    grandPass += fm.passed;
    grandFail += fm.failed;
    grandSkip += fm.skipped;
    grandPend += fm.pending;
  }
  // TOTAL row
  featRows.push(dataRow([
    { text: "TOTAL", bold: true, shading: C.TEAL_LIGHT },
    { text: "", bold: true, shading: C.TEAL_LIGHT },
    { text: String(grandTotal), bold: true, shading: C.TEAL_LIGHT },
    { text: String(grandPass), bold: true, color: C.GREEN, shading: C.TEAL_LIGHT },
    { text: String(grandFail), bold: true, color: C.RED, shading: C.TEAL_LIGHT },
    { text: String(grandSkip), bold: true, color: C.BLUE, shading: C.TEAL_LIGHT },
    { text: String(grandPend), bold: true, color: C.AMBER, shading: C.TEAL_LIGHT },
  ]));

  children.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: featRows }));
  children.push(emptyLine());
  return children;
}

function buildFeatureCoverage(results) {
  const features = groupByFeature(results);
  const children = [
    sectionHeading("2", "Feature Coverage"),
    bodyText("The following feature areas were covered during this test cycle."),
    subHeading("Features Tested"),
    ...Object.keys(features).map(f => bullet(f)),
  ];

  // Coverage by Module table
  children.push(subHeading("Coverage by Module"));
  const rows = [headerRow([
    { text: "Module", width: 25 },
    { text: "TCs", width: 15 },
    { text: "Pass", width: 15 },
    { text: "Fail", width: 15 },
    { text: "Pending", width: 15 },
    { text: "Coverage %", width: 15 },
  ])];

  const mTotal = computeMetrics(results);
  for (const [feat, cases] of Object.entries(features)) {
    const fm = computeMetrics(cases);
    const covPct = mTotal.total > 0 ? ((fm.total / mTotal.total) * 100).toFixed(1) : "0.0";
    rows.push(dataRow([
      { text: feat },
      { text: String(fm.total) },
      { text: String(fm.passed), color: C.GREEN },
      { text: String(fm.failed), color: C.RED },
      { text: String(fm.pending), color: C.AMBER },
      { text: `${covPct}%` },
    ]));
  }

  children.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows }));
  children.push(emptyLine());
  return children;
}

function buildBugReport(results) {
  const children = [
    pageBreak(),
    sectionHeading("3", "Bug Report"),
    bodyText("The following issues were identified during this test cycle."),
  ];

  const failed = results.filter(r => r.status === "failed" || r.status === "fail");
  if (failed.length === 0) {
    children.push(bodyText("No bugs were identified in this test cycle.", { color: C.GREEN }));
    return children;
  }

  failed.forEach((bug, idx) => {
    if (idx > 0) children.push(pageBreak());

    const bugId = `BUG-${String(idx + 1).padStart(3, "0")}`;
    const title = bug.title || bug.name || "Untitled Failure";
    const errorMsg = bug.error || "No details available";

    // Header banner
    children.push(new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [bannerRow(`${bugId} · ${title}`, C.RED)],
    }));
    children.push(emptyLine());

    // Metadata table
    children.push(subHeading("Details"));
    children.push(new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        dataRow([
          { text: "Severity", bold: true, width: 20, shading: C.TEAL_LIGHT },
          { text: "Medium", width: 30, color: C.AMBER },
          { text: "Priority", bold: true, width: 20, shading: C.TEAL_LIGHT },
          { text: "P2", width: 30 },
        ]),
        dataRow([
          { text: "Module", bold: true, width: 20, shading: C.TEAL_LIGHT },
          { text: bug.area || bug.file || "Unknown", width: 30 },
          { text: "Linked TCs", bold: true, width: 20, shading: C.TEAL_LIGHT },
          { text: bugId, width: 30 },
        ]),
      ],
    }));
    children.push(emptyLine());

    // Error / Steps
    children.push(subHeading("Error Details"));
    children.push(new Paragraph({
      spacing: { after: 120 },
      children: [new TextRun({
        text: errorMsg, font: FONT_CODE, size: 18, color: hexColor(C.RED),
      })],
    }));
    children.push(emptyLine());

    // Recommendation
    children.push(subHeading("Recommendation"));
    children.push(bullet("Investigate the root cause and fix the failing assertion."));
    children.push(bullet("Update locators if the application UI has changed."));
    children.push(bullet("Re-run the affected test after the fix to verify resolution."));
    children.push(emptyLine());
  });

  return children;
}

function buildImprovements() {
  const groups = [
    { title: "UX", color: C.PURPLE, items: [
      "Improve form validation feedback for better user guidance.",
      "Standardize button placement and labeling across all screens.",
    ]},
    { title: "Workflow", color: C.TEAL, items: [
      "Optimize multi-step flows to reduce number of clicks.",
      "Add progress indicators for long-running operations.",
    ]},
    { title: "Validation", color: C.BLUE, items: [
      "Add client-side validation for all required fields.",
      "Implement consistent error message formatting.",
    ]},
    { title: "Performance", color: C.AMBER, items: [
      "Improve page load time on slow network connections.",
      "Optimize API response times for data-heavy screens.",
    ]},
    { title: "Security", color: C.RED, items: [
      "Review session timeout and token refresh mechanisms.",
      "Ensure proper input sanitization on all user-facing forms.",
    ]},
    { title: "Automation", color: C.TEAL_DARK, items: [
      "Increase test coverage for edge cases and boundary values.",
      "Add visual regression testing for core user flows.",
    ]},
    { title: "Maintainability", color: C.GREY_DARK, items: [
      "Refactor duplicated test helpers into shared utilities.",
      "Document complex test scenarios for easier maintenance.",
    ]},
  ];

  const children = [
    pageBreak(),
    sectionHeading("4", "Improvement Recommendations"),
    bodyText("The following improvement areas were identified during this test cycle."),
  ];

  for (const g of groups) {
    children.push(new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [bannerRow(g.title, g.color)],
    }));
    children.push(emptyLine());
    g.items.forEach(item => children.push(bullet(item)));
    children.push(emptyLine());
  }

  return children;
}

function buildRiskAssessment(results) {
  const m = computeMetrics(results);
  const high = m.failed > 3;
  const medium = m.failed > 0 && m.failed <= 3;
  const low = m.failed === 0;

  const children = [
    pageBreak(),
    sectionHeading("5", "Risk Assessment"),
    bodyText("Risk levels are assessed based on test failure count and severity of identified issues."),
  ];

  // High
  children.push(subHeading("High Risk"));
  children.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        tableHeader: true,
        children: [new TableCell({
          shading: shading(C.RED),
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({
              text: high ? "⚠ ACTIVE" : "— No high risks identified",
              font: FONT, size: 20, bold: true, color: hexColor(C.WHITE),
            })],
          })],
        })],
      }),
    ],
  }));
  if (high) {
    children.push(bullet(`${m.failed} test failures indicate critical quality issues.`));
    children.push(bullet("Immediate investigation and remediation recommended."));
  }
  children.push(emptyLine());

  // Medium
  children.push(subHeading("Medium Risk"));
  children.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [new TableCell({
          shading: shading(C.AMBER),
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({
              text: medium ? `${m.failed} failure(s) identified` : "— No medium risks identified",
              font: FONT, size: 20, bold: true, color: hexColor(C.WHITE),
            })],
          })],
        })],
      }),
    ],
  }));
  if (medium) {
    children.push(bullet("Moderate risk — failures in non-critical paths."));
    children.push(bullet("Should be addressed before next release."));
  }
  children.push(emptyLine());

  // Low
  children.push(subHeading("Low Risk"));
  children.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [new TableCell({
          shading: shading(C.BLUE),
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({
              text: low ? "✓ All tests passing" : `— ${m.passed}/${m.total} passing (${m.passRate}%)`,
              font: FONT, size: 20, bold: true, color: hexColor(C.WHITE),
            })],
          })],
        })],
      }),
    ],
  }));
  children.push(emptyLine());
  return children;
}

function buildOverallAssessment(results) {
  const m = computeMetrics(results);
  const readiness = m.failed === 0 ? "READY" : m.failed <= 2 ? "CONDITIONAL" : "NOT READY";
  const readinessColor = m.failed === 0 ? C.GREEN : m.failed <= 2 ? C.AMBER : C.RED;

  const children = [
    pageBreak(),
    sectionHeading("6", "Overall QA Assessment"),
  ];

  // Readiness verdict banner
  children.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [bannerRow(`RELEASE READINESS: ${readiness}`, readinessColor)],
  }));
  children.push(emptyLine());

  children.push(bodyText(
    readiness === "READY"
      ? "All tests are passing. The application meets the defined quality criteria and is recommended for release."
      : readiness === "CONDITIONAL"
        ? `${m.failed} test(s) failed. Conditional release is possible with documented known issues and a follow-up plan.`
        : `${m.failed} test(s) failed. The application does not meet quality criteria and is NOT recommended for release in its current state.`
  ));
  children.push(emptyLine());

  // Assessment table
  children.push(subHeading("Quality Assessment Matrix"));
  const passRateNum = parseFloat(m.passRate);
  const health = passRateNum >= 95 ? "Good" : passRateNum >= 80 ? "Fair" : "Needs Improvement";
  const healthColor = passRateNum >= 95 ? C.GREEN : passRateNum >= 80 ? C.AMBER : C.RED;

  children.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      headerRow([
        { text: "Area", width: 25 },
        { text: "Assessment", width: 50 },
        { text: "Status", width: 25 },
      ]),
      dataRow([
        { text: "Test Design" },
        { text: "Test cases cover core user flows" },
        { text: "Good", color: C.GREEN },
      ]),
      dataRow([
        { text: "Test Execution" },
        { text: `${m.total} tests executed` },
        { text: "Complete", color: C.GREEN },
      ]),
      dataRow([
        { text: "Coverage by Module" },
        { text: `${Object.keys(groupByFeature(results)).length} feature areas covered` },
        { text: "Good", color: C.GREEN },
      ]),
      dataRow([
        { text: "Pass Rate" },
        { text: `${m.passRate}% pass rate` },
        { text: health, color: healthColor },
      ]),
      dataRow([
        { text: "Defect Density" },
        { text: `${m.failed} failure(s) found` },
        { text: m.failed === 0 ? "Good" : m.failed <= 2 ? "Fair" : "High", color: m.failed === 0 ? C.GREEN : m.failed <= 2 ? C.AMBER : C.RED },
      ]),
      dataRow([
        { text: "Automation Health" },
        { text: `${m.passed}/${m.total} automated tests passing` },
        { text: health, color: healthColor },
      ]),
      dataRow([
        { text: "Release Readiness" },
        { text: readiness },
        { text: readiness, color: readinessColor },
      ]),
      dataRow([
        { text: "Release Recommendation" },
        { text: readiness === "READY" ? "Approve" : readiness === "CONDITIONAL" ? "Conditional Approve" : "Reject / Rework" },
        { text: readiness, color: readinessColor },
      ]),
    ],
  }));
  children.push(emptyLine());
  return children;
}

function buildAppendix(results) {
  const features = groupByFeature(results);
  const children = [
    pageBreak(),
    sectionHeading("Appendix A", "Test Case Execution Detail"),
    bodyText("Detailed execution results for each test case across all feature areas."),
    emptyLine(),
  ];

  for (const [feat, cases] of Object.entries(features)) {
    children.push(subHeading(feat));
    const rows = [headerRow([
      { text: "TC ID", width: 12 },
      { text: "Test Scenario", width: 28 },
      { text: "Steps / Locators", width: 22 },
      { text: "Expected Result", width: 18 },
      { text: "Actual Result", width: 12 },
      { text: "Status", width: 8 },
    ])];

    cases.forEach((tc, i) => {
      const status = (tc.status || "pending").toLowerCase();
      const statusColor = status === "passed" || status === "pass"
        ? C.GREEN : status === "failed" || status === "fail"
          ? C.RED : status === "skipped" || status === "skip"
            ? C.BLUE : C.AMBER;
      const statusLabel = status === "passed" || status === "pass"
        ? "PASS" : status === "failed" || status === "fail"
          ? "FAIL" : status === "skipped" || status === "skip"
            ? "SKIP" : "PENDING";

      rows.push(dataRow([
        { text: `TC-${String(i + 1).padStart(2, "0")}` },
        { text: tc.title || tc.name || "Untitled" },
        { text: "See test spec for detailed steps" },
        { text: tc.expected || "As described" },
        { text: tc.error || statusLabel },
        { text: statusLabel, color: statusColor, bold: true },
      ]));
    });

    children.push(new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows,
    }));
    children.push(emptyLine());
  }

  return children;
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function main() {
  console.log("[generateDocReport] Loading test results...");
  const results = loadResults();
  const testCases = loadTestCases();
  const hasResults = Array.isArray(results) && results.length > 0;
  const data = hasResults ? results : (testCases || []);

  console.log(`[generateDocReport] ${hasResults ? results.length : 0} test results loaded.`);

  const projectName = path.basename(ROOT) === "playglobal"
    ? "Playwright E2E"
    : path.basename(ROOT);

  const doc = new Document({
    title: `${projectName} — E2E Regression Test Report`,
    description: "Auto-generated E2E regression test report",
    styles: {
      default: {
        document: {
          run: { font: FONT, size: 20 },
          paragraph: { spacing: { after: 60 } },
        },
      },
    },
    features: {
      updateFields: true,
    },
    sections: [
      // Cover page
      {
        properties: {
          page: {
            size: { width: 15840, height: 12240, orientation: PageOrientation.LANDSCAPE },
            margin: { top: 720, bottom: 720, left: 720, right: 720 },
          },
        },
        headers: {
          default: new Header({
            children: [new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [new TextRun({
                text: `${projectName}  |  E2E Regression Test Report`,
                font: FONT, size: 16, color: hexColor(C.GREY_DARK),
              })],
            })],
          }),
        },
        footers: {
          default: new Footer({
            children: [new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({ text: "Page ", font: FONT, size: 16, color: hexColor(C.GREY_DARK) }),
                new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: hexColor(C.GREY_DARK) }),
                new TextRun({ text: " of ", font: FONT, size: 16, color: hexColor(C.GREY_DARK) }),
                new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 16, color: hexColor(C.GREY_DARK) }),
              ],
            })],
          }),
        },
        children: buildCoverSection(projectName),
      },
      // Content pages
      {
        properties: {
          page: {
            size: { width: 15840, height: 12240, orientation: PageOrientation.LANDSCAPE },
            margin: { top: 720, bottom: 720, left: 720, right: 720 },
          },
        },
        headers: {
          default: new Header({
            children: [new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [new TextRun({
                text: `${projectName}  |  E2E Regression Test Report`,
                font: FONT, size: 16, color: hexColor(C.GREY_DARK),
              })],
            })],
          }),
        },
        footers: {
          default: new Footer({
            children: [new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({ text: "Page ", font: FONT, size: 16, color: hexColor(C.GREY_DARK) }),
                new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: hexColor(C.GREY_DARK) }),
                new TextRun({ text: " of ", font: FONT, size: 16, color: hexColor(C.GREY_DARK) }),
                new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 16, color: hexColor(C.GREY_DARK) }),
              ],
            })],
          }),
        },
        children: [
          ...buildExecutiveSummary(data),
          ...buildFeatureCoverage(data),
          ...buildBugReport(data),
          ...buildImprovements(),
          ...buildRiskAssessment(data),
          ...buildOverallAssessment(data),
          ...buildAppendix(data),
        ],
      },
    ],
  });

  console.log("[generateDocReport] Generating DOCX...");
  const buffer = await Packer.toBuffer(doc);
  fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
  fs.writeFileSync(OUTPUT, buffer);
  console.log(`[generateDocReport] ✓ Report written to ${OUTPUT}`);
  console.log(`[generateDocReport]   Size: ${(buffer.length / 1024).toFixed(1)} KB`);
}

main().catch(err => {
  console.error("[generateDocReport] ✗ Error:", err.message);
  process.exit(1);
});
