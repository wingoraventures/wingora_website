// Reads a sales file in the browser. Nothing is uploaded.
import { DAY_MS } from "./forecast.js";

const MAX_DAYS = 84;
const MAX_ITEMS = 5;
const MIN_DAYS = 28;

export class SalesFileError extends Error {}

function splitRows(text) {
    const clean = text.replace(/^\uFEFF/, "");
    const firstLine = clean.slice(0, clean.search(/\r?\n|$/));
    const delimiter = [",", ";", "\t"].reduce((best, d) => (firstLine.split(d).length > firstLine.split(best).length ? d : best), ",");
    const rows = [];
    let row = [];
    let cell = "";
    let quoted = false;
    for (let i = 0; i < clean.length; i++) {
        const c = clean[i];
        if (quoted) {
            if (c === '"' && clean[i + 1] === '"') { cell += '"'; i++; }
            else if (c === '"') quoted = false;
            else cell += c;
        } else if (c === '"' && !cell) quoted = true;
        else if (c === delimiter) { row.push(cell.trim()); cell = ""; }
        else if (c === "\n") { row.push(cell.trim()); rows.push(row); row = []; cell = ""; }
        else if (c !== "\r") cell += c;
    }
    row.push(cell.trim());
    rows.push(row);
    return rows.filter((r) => r.some(Boolean));
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function toDay(y, m, d) {
    const year = y < 100 ? 2000 + y : y;
    const date = new Date(Date.UTC(year, m - 1, d));
    // Reject impossible dates such as 31/02, which JavaScript would roll over.
    if (year < 1990 || year > 2100 || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
    return date.getTime() / DAY_MS;
}

function parseDay(text, monthFirst) {
    let m = text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?!\d)/);
    if (m) return toDay(+m[1], +m[2], +m[3]);
    m = text.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})(?!\d)/);
    if (m) return monthFirst ? toDay(+m[3], +m[1], +m[2]) : toDay(+m[3], +m[2], +m[1]);
    m = text.match(/^(\d{1,2})[-\s]([a-z]{3})[a-z]*[-\s,]+(\d{4}|\d{2})(?!\d)/i);
    if (m) return toDay(+m[3], MONTHS.indexOf(m[2].toLowerCase()) + 1, +m[1]);
    return null;
}

// 03/04 is read as 3 April unless some row can only be month-first.
function isMonthFirst(values) {
    const pairs = values.map((v) => v.match(/^(\d{1,2})[-/.](\d{1,2})[-/.]\d{2,4}/)).filter(Boolean);
    return !pairs.some((p) => +p[1] > 12) && pairs.some((p) => +p[2] > 12);
}

function toNumber(text) {
    const cleaned = String(text ?? "").replace(/₹|rs\.?|inr|[$,\s]/gi, "");
    return /^-?\d+(\.\d+)?$/.test(cleaned) ? Number(cleaned) : null;
}

const findColumn = (headers, patterns, used = []) => {
    for (const p of patterns) {
        const i = headers.findIndex((h, n) => !used.includes(n) && p.test(h));
        if (i !== -1) return i;
    }
    return -1;
};

export function readSalesCsv(text) {
    if (text.startsWith("PK") || text.includes("\u0000")) {
        throw new SalesFileError("That looks like an Excel file. In Excel, use Save As and choose CSV, then try again.");
    }
    const rows = splitRows(text);
    if (rows.length < 2) throw new SalesFileError("The file has no sales rows. It needs a header row, then one row per sale or per day.");

    const headers = rows[0].map((h) => h.toLowerCase());
    const body = rows.slice(1);
    const dateCol = findColumn(headers, [/^date$/, /date/, /^day$/]);
    if (dateCol === -1) throw new SalesFileError('No date column found. Name one column "Date".');
    const qtyCol = findColumn(headers, [/^(qty|quantity|units)$/, /qty|quantity|units|sold/, /amount|total|sales|revenue|value/], [dateCol]);
    if (qtyCol === -1) throw new SalesFileError('No quantity column found. Name one column "Quantity" or "Amount".');
    // Money totals can be forecast, but can't be turned into a stock plan.
    const isMoney = !/qty|quantity|units|sold/.test(headers[qtyCol]);
    const itemCol = findColumn(headers, [/^(item|product)$/, /item|product|sku|description|name/], [dateCol, qtyCol]);

    const monthFirst = isMonthFirst(body.map((r) => r[dateCol] ?? ""));
    const items = new Map();
    let first = Infinity;
    let last = -Infinity;
    let used = 0;
    for (const r of body) {
        const day = parseDay(r[dateCol] ?? "", monthFirst);
        const qty = toNumber(r[qtyCol]);
        if (day === null || qty === null) continue;
        const name = (itemCol === -1 ? "" : r[itemCol]) || "All sales";
        if (!items.has(name)) items.set(name, new Map());
        const days = items.get(name);
        days.set(day, (days.get(day) ?? 0) + qty);
        first = Math.min(first, day);
        last = Math.max(last, day);
        used++;
    }
    if (!used) throw new SalesFileError("None of the rows had a readable date and quantity. Use dates like 25/12/2026.");
    const length = Math.min(MAX_DAYS, last - first + 1);
    if (length < MIN_DAYS) throw new SalesFileError(`The file covers ${length} ${length === 1 ? "day" : "days"}. A forecast needs at least ${MIN_DAYS}.`);

    const startDay = last - length + 1;
    const products = [...items]
        .map(([name, days]) => ({ name, values: Array.from({ length }, (_, i) => Math.max(0, days.get(startDay + i) ?? 0)) }))
        .map((p) => ({ ...p, total: p.values.reduce((a, b) => a + b, 0) }))
        .filter((p) => p.total > 0)
        .sort((a, b) => b.total - a.total)
        .slice(0, MAX_ITEMS);
    if (!products.length) throw new SalesFileError("Every quantity in the file is zero, so there is nothing to forecast.");
    return { startDay, products, isMoney, rows: used, skipped: body.length - used };
}
