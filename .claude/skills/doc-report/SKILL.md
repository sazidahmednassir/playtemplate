---
name: doc-report
description: >
  Generate a structured DOCX regression test report at docreport/Test-Report.docx.
  Use whenever the user asks to "generate report", "build report", "update report",
  "create the Word report", "DOCX report", "refresh report", or "regenerate the report".
  Mirrors a 6-section + Appendix A structure with embedded screenshots, color-coded
  tables, metrics, bug entries, and an overall release readiness verdict.
---

# DOCX Test Report Generator

Use this skill whenever the user asks to (re)generate or update the
regression test report as a Word document.

## One-line command
```bash
cd /home/nassir/Documents/playglobal && node scripts/generateDocReport.js
```

Output: `docreport/Test-Report.docx` (typically 200-600 KB depending on
embedded screenshots), built from `evidence/results.json` (required) and
optionally `data/testcases.js` (enriches Appendix A) — see
[references/report-structure.md](references/report-structure.md) for exactly what
each of the 6 sections + Appendix A contains, the color palette, and the
common pitfalls list. Read that file when you need to explain, validate, or
debug the report's actual content; you don't need it just to run the
one-liner above.

## Pre-flight checklist before generating
```bash
ls evidence/results.json   # confirm test results exist
ls docreport/               # confirm output directory exists
cat package.json | grep docx  # confirm the docx package is installed
```

## Validation after generation
```bash
ls -la docreport/Test-Report.docx   # expect >100 KB
unzip -p docreport/Test-Report.docx word/document.xml | grep -oE "[1-6]\. [A-Z][a-zA-Z ]+" | sort -u
```
Expect all 6 section headings present in the output.
