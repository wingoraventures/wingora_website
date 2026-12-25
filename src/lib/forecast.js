// Small daily-sales forecaster used by the live demo on the home page.
// Dates are day numbers (days since 1970-01-01, UTC) so there are no timezone surprises.

export const DAY_MS = 86400000;
export const dayOfWeek = (day) => (((day + 4) % 7) + 7) % 7; // 0 = Sunday
export const dayToDate = (day) => new Date(day * DAY_MS);
export const formatDay = (day, opts = { day: "numeric", month: "short" }) =>
    dayToDate(day).toLocaleDateString("en-IN", { ...opts, timeZone: "UTC" });

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

// How each weekday compares with an average day (1 = average).
export function weekdayPattern(values, startDay) {
    const overall = mean(values);
    if (!overall) return Array(7).fill(1);
    const buckets = Array.from({ length: 7 }, () => []);
    values.forEach((v, i) => buckets[dayOfWeek(startDay + i)].push(v));
    return buckets.map((b) => (b.length ? mean(b) / overall : 1));
}

// Weekday pattern x recent level x a damped trend. Returns [{ day, value, low, high }].
export function forecast(values, startDay, horizon) {
    const recent = values.slice(-56);
    const recentStart = startDay + values.length - recent.length;
    const pattern = weekdayPattern(recent, recentStart);

    const level = mean(recent.slice(-14));
    const before = mean(recent.slice(-28, -14));
    const weeklyGrowth = before > 0 && recent.length >= 28 ? clamp(Math.sqrt(level / before), 0.9, 1.1) : 1;

    const average = mean(recent);
    const errors = recent.map((v, i) => v - average * pattern[dayOfWeek(recentStart + i)]);
    const spread = 1.28 * Math.sqrt(mean(errors.map((e) => e * e)));

    const next = startDay + values.length;
    let growth = 1;
    let step = weeklyGrowth ** (1 / 7);
    return Array.from({ length: horizon }, (_, i) => {
        growth *= step;
        step = 1 + (step - 1) * 0.93; // the trend fades out instead of running away
        const value = Math.max(0, level * growth * pattern[dayOfWeek(next + i)]);
        return { day: next + i, value, low: Math.max(0, value - spread), high: value + spread };
    });
}

// Hide the last `days` days, forecast them, and compare. Returns total error as a share of sales, or null.
export function backtest(values, startDay, days = 14) {
    if (values.length < days + 14) return null;
    const actual = values.slice(-days);
    const total = actual.reduce((a, b) => a + b, 0);
    if (!total) return null;
    const predicted = forecast(values.slice(0, -days), startDay, days);
    return actual.reduce((sum, v, i) => sum + Math.abs(v - predicted[i].value), 0) / total;
}

// When stock runs out, when to order, and how much to order to cover `cover` days after delivery.
export function planStock(future, stock, leadDays, cover = 14) {
    const today = future[0].day - 1;
    let left = stock;
    let runsOut = null;
    for (const f of future) {
        left -= f.value;
        if (left < 0) {
            runsOut = f.day;
            break;
        }
    }
    const arrives = (orderDay) => orderDay + leadDays;
    const orderBy = runsOut === null ? null : Math.max(today, runsOut - leadDays);
    const daysShort = runsOut === null ? 0 : Math.max(0, arrives(orderBy) - runsOut);

    let quantity = 0;
    if (orderBy !== null) {
        const from = arrives(orderBy);
        quantity = Math.ceil(future.filter((f) => f.day >= from && f.day < from + cover).reduce((s, f) => s + f.value, 0));
    }
    return { today, runsOut, orderBy, daysShort, quantity };
}
