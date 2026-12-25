// Made-up sales for a sample supermarket, ending yesterday. Fixed seed, so every visitor sees the same shop.
import { DAY_MS, dayOfWeek, dayToDate } from "../lib/forecast.js";

const DAYS = 84;

const items = [
    { name: "Basmati rice 5 kg", base: 18, weekend: 1.55, growth: 0.25, stock: 118 },
    { name: "Sunflower oil 1 L", base: 42, weekend: 1.7, growth: 0.1, stock: 610 },
    { name: "Toor dal 1 kg", base: 26, weekend: 1.25, growth: -0.12, stock: 330 },
    { name: "Tea powder 500 g", base: 15, weekend: 1.1, growth: 0.05, stock: 70 },
    { name: "Detergent 2 kg", base: 11, weekend: 1.9, growth: 0.18, stock: 205 },
];

function random(seed) {
    let s = seed;
    return () => {
        s = (s * 16807) % 2147483647;
        return s / 2147483647;
    };
}

export function sampleSales() {
    // Today's date in India, as a day number.
    const today = Math.floor((Date.now() + 5.5 * 3600000) / DAY_MS);
    const startDay = today - DAYS;
    const products = items.map((item, n) => {
        const next = random(4711 + n * 977);
        const values = Array.from({ length: DAYS }, (_, i) => {
            const d = dayOfWeek(startDay + i);
            const week = d === 6 || d === 0 ? item.weekend : d === 5 ? 1 + (item.weekend - 1) * 0.4 : 1;
            const noise = 0.84 + next() * 0.32;
            return Math.round(item.base * (1 + (item.growth * i) / DAYS) * week * noise);
        });
        return { name: item.name, stock: item.stock, values };
    });
    return { startDay, products };
}

export function toCsv({ startDay, products }) {
    const lines = ["Date,Item,Quantity"];
    products[0].values.forEach((_, i) => {
        const date = dayToDate(startDay + i).toISOString().slice(0, 10).split("-").reverse().join("/");
        for (const p of products) lines.push(`${date},${p.name},${p.values[i]}`);
    });
    return lines.join("\n");
}
