// Excel Result Writer
// -----------------------------------------------------------------------------
// Reads a source test-case workbook, writes the "Actual Result" column for a
// given TC ID after a test runs, and saves a timestamped copy into excel/results/.
//
// Source workbook (input)  : excel/Test-Cases.xlsx
// Output (per test run)    : excel/results/Test-Results-<timestamp>.xlsx
//
// Multiple tests in the same run accumulate into ONE output file (the writer
// reuses the run's timestamp until reset). Call flush() from test.afterAll if
// you want to force a save; it auto-saves after every update.

const path = require("path");
const fs = require("fs");
const XLSX = require("xlsx");

const ROOT = path.resolve(__dirname, "..");
const SOURCE = path.join(ROOT, "excel", "Test-Cases.xlsx");
const RESULTS_DIR = path.join(ROOT, "excel", "results");

// Header → expected column index mapping (1-based for Excel ergonomics).
const COLUMNS = {
  ID: 1,
  TITLE: 2,
  PRECONDITION: 3,
  DESCRIPTION: 4,
  STEPS: 5,
  EXPECTED: 6,
  ACTUAL: 7,
  COMMENTS: 8,
};

function timestampForRun() {
  if (process.env.PLAYWRIGHT_RUN_TIMESTAMP) {
    return process.env.PLAYWRIGHT_RUN_TIMESTAMP;
  }
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  );
}

class ExcelResultWriter {
  constructor() {
    if (!fs.existsSync(SOURCE)) {
      console.warn(`[ExcelResultWriter] Source workbook not found at ${SOURCE}. Results will not be written.`);
      this._disabled = true;
      return;
    }
    fs.mkdirSync(RESULTS_DIR, { recursive: true });

    this.runId = timestampForRun();
    this.outPath = path.join(RESULTS_DIR, `Test-Results-${this.runId}.xlsx`);

    if (!fs.existsSync(this.outPath)) {
      fs.copyFileSync(SOURCE, this.outPath);
    }

    this._sourceActuals = this._snapshotSourceActuals();
    this._disabled = false;
  }

  /** Snapshot column G from the source workbook so we can tell baseline from run-time writes. */
  _snapshotSourceActuals() {
    const wb = XLSX.readFile(SOURCE, { sheets: Object.keys(XLSX.readFile(SOURCE, { sheets: [] }).Sheets) });
    const snapshot = {};
    for (const sheetName of wb.SheetNames) {
      const ws = wb.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
      const actuals = {};
      for (let i = 1; i < data.length; i++) {
        const row = data[i];
        const id = row[COLUMNS.ID - 1];
        const actual = row[COLUMNS.ACTUAL - 1];
        if (id != null) actuals[String(id).trim()] = actual;
      }
      snapshot[sheetName] = actuals;
    }
    return snapshot;
  }

  /**
   * Write the actual-result for one TC.
   * @param {string} sheetName - Excel sheet/tab name (e.g. "Authentication").
   * @param {string|number} tcId - Test case ID (e.g. "AUTH-01" or 1).
   * @param {string} detail - Result text (e.g. "PASS", "FAIL — 500 error").
   */
  write(sheetName, tcId, detail = "PASS") {
    if (this._disabled) return;

    const tcKey = String(tcId).trim();
    const wb = XLSX.readFile(this.outPath);
    const ws = wb.Sheets[sheetName];
    if (!ws) {
      console.warn(`[ExcelResultWriter] Sheet "${sheetName}" not found in ${this.outPath}`);
      return;
    }

    const range = XLSX.utils.decode_range(ws["!ref"] || "A1:H1");
    const baselineActuals = this._sourceActuals[sheetName] || {};

    for (let rowIdx = range.s.r + 1; rowIdx <= range.e.r; rowIdx++) {
      const cellAddr = XLSX.utils.encode_cell({ r: rowIdx, c: COLUMNS.ID - 1 });
      const cell = ws[cellAddr];
      if (!cell) continue;
      const cellValue = String(cell.v).trim();
      if (cellValue !== tcKey && cellValue.replace(/^0+/, "") !== tcKey.replace(/^0+/, "")) continue;

      const actualAddr = XLSX.utils.encode_cell({ r: rowIdx, c: COLUMNS.ACTUAL - 1 });
      const currentVal = ws[actualAddr] ? String(ws[actualAddr].v).trim() : "";

      const tcBaseline = baselineActuals[tcKey];
      const isBaseline = tcBaseline == null || currentVal === String(tcBaseline).trim();

      if (isBaseline) {
        // First write this run: overwrite
        ws[actualAddr] = { t: "s", v: detail };
      } else {
        // Sibling already wrote: merge
        ws[actualAddr] = { t: "s", v: `${currentVal} | ${detail}` };
      }
      break;
    }

    XLSX.writeFile(wb, this.outPath);
  }

  /** Force-save the current workbook. Called automatically after every write. */
  flush() {
    // Writes are already flushed in write(). This method exists for explicit
    // calls from test.afterAll if needed.
  }
}

let _instance = null;

function getWriter() {
  if (!_instance) {
    _instance = new ExcelResultWriter();
  }
  return _instance;
}

module.exports = {
  ExcelResultWriter,
  getWriter,
  PATHS: { SOURCE, RESULTS_DIR },
};
