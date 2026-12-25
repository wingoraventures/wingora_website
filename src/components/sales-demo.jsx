import { useEffect, useMemo, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { Download, RotateCcw, Upload } from "lucide-react";
import { sampleSales, toCsv } from "../data/sampleSales";
import { backtest, forecast, formatDay, planStock, weekdayPattern } from "../lib/forecast";
import { readSalesCsv, SalesFileError } from "../lib/salesCsv";

const PAST = 28;
const AHEAD = 21;
const HORIZON = 75;
const WEEKDAYS = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];
const long = { weekday: "short", day: "numeric", month: "short" };
const num = (n) => Math.round(n).toLocaleString("en-IN");

const sum = (xs) => xs.reduce((a, b) => a + b, 0);

function prepare({ startDay, products, isMoney = false }) {
    return products.map((p) => {
        const future = forecast(p.values, startDay, HORIZON);
        const daily = sum(future.slice(0, 14).map((f) => f.value)) / 14;
        return { ...p, startDay, isMoney, future, daily, stock: p.stock ?? Math.ceil(daily * 10), error: backtest(p.values, startDay) };
    });
}

// The width in real pixels keeps text and strokes crisp at every screen size.
function useWidth() {
    const ref = useRef(null);
    const [width, setWidth] = useState(640);
    useEffect(() => {
        const ro = new ResizeObserver(([e]) => setWidth(Math.max(260, e.contentRect.width)));
        ro.observe(ref.current);
        return () => ro.disconnect();
    }, []);
    return [ref, width];
}

function SalesChart({ product, plan }) {
    const [box, W] = useWidth();
    const [hover, setHover] = useState(null);
    const H = 268;
    const pad = { l: 34, r: 10, t: 34, b: 26 };
    const { values, startDay, future } = product;

    const past = values.slice(-PAST).map((value, i) => ({ day: startDay + values.length - PAST + i, value }));
    const ahead = future.slice(0, AHEAD);
    const points = [...past, ...ahead];
    const max = Math.max(...past.map((d) => d.value), ...ahead.map((d) => d.high), 1) * 1.08;

    const x = (i) => pad.l + (i / (points.length - 1)) * (W - pad.l - pad.r);
    const y = (v) => H - pad.b - (v / max) * (H - pad.t - pad.b);
    const line = (list, from) => list.map((d, i) => `${i ? "L" : "M"}${x(from + i).toFixed(1)} ${y(d.value).toFixed(1)}`).join("");
    const last = past[past.length - 1];
    const joined = [{ ...last, low: last.value, high: last.value }, ...ahead];
    const band =
        joined.map((d, i) => `${i ? "L" : "M"}${x(PAST - 1 + i)} ${y(d.high)}`).join("") +
        [...joined].reverse().map((d, i) => `L${x(PAST - 1 + joined.length - 1 - i)} ${y(d.low)}`).join("") + "Z";

    const outIndex = plan?.runsOut ? points.findIndex((d) => d.day === plan.runsOut) : -1;
    const ticks = [0, max / 2.16, max / 1.08];
    const shown = hover === null ? null : points[hover];

    const onMove = (e) => {
        const rect = box.current.getBoundingClientRect();
        const i = Math.round(((e.clientX - rect.left - pad.l) / (W - pad.l - pad.r)) * (points.length - 1));
        setHover(Math.min(points.length - 1, Math.max(0, i)));
    };

    return (
        <div ref={box} className="relative" onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)}>
            <svg
                width={W}
                height={H}
                className="block max-w-full touch-pan-y"
                role="img"
                aria-label={`${product.name}: sales for the last ${PAST} days and a forecast for the next ${AHEAD} days.${plan?.runsOut ? ` Stock runs out on ${formatDay(plan.runsOut, long)}.` : ""}`}
            >
                {ticks.map((t) => (
                    <g key={t}>
                        <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="var(--color-line)" />
                        <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--color-ink-soft)">
                            {Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(Math.round(t))}
                        </text>
                    </g>
                ))}

                <g key={product.name} className="chart-wipe">
                    <path d={band} fill="var(--color-wing)" fillOpacity="0.1" />
                    <path d={line(past, 0)} fill="none" stroke="var(--color-wing)" strokeWidth="2.25" strokeLinejoin="round" />
                    <path d={line(joined, PAST - 1)} fill="none" stroke="var(--color-wing)" strokeWidth="2.25" strokeDasharray="4 5" strokeLinejoin="round" />
                </g>

                <line x1={x(PAST - 1)} x2={x(PAST - 1)} y1={pad.t - 8} y2={H - pad.b} stroke="var(--color-ink)" strokeOpacity="0.25" />
                <text x={x(PAST - 1) - 8} y={14} textAnchor="end" fontSize="12" fill="var(--color-ink-soft)">Sold</text>
                <text x={x(PAST - 1) + 8} y={14} fontSize="12" fill="var(--color-ink-soft)">Forecast</text>

                {outIndex !== -1 && (
                    <g style={{ transform: `translateX(${x(outIndex)}px)` }} className="transition-transform duration-300 ease-out">
                        <line y1={pad.t - 8} y2={H - pad.b} stroke="var(--color-ascent)" strokeWidth="1.5" />
                        <circle cy={H - pad.b} r="4" fill="var(--color-ascent)" />
                        <text
                            x={outIndex > points.length - 8 ? -8 : 8}
                            y={pad.t + 4}
                            textAnchor={outIndex > points.length - 8 ? "end" : "start"}
                            fontSize="12"
                            fontWeight="600"
                            fill="var(--color-ascent)"
                            stroke="#fff"
                            strokeWidth="4"
                            paintOrder="stroke"
                        >
                            Runs out
                        </text>
                    </g>
                )}

                {[0, 14, PAST - 1, PAST + 13].map((i) => (
                    <text key={i} x={x(i)} y={H - 6} textAnchor={i === 0 ? "start" : "middle"} fontSize="11" fill="var(--color-ink-soft)">
                        {formatDay(points[i].day)}
                    </text>
                ))}

                {shown && (
                    <g>
                        <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={H - pad.b} stroke="var(--color-ink)" strokeOpacity="0.2" />
                        <circle cx={x(hover)} cy={y(shown.value)} r="4.5" fill="#fff" stroke="var(--color-wing)" strokeWidth="2" />
                    </g>
                )}
            </svg>
            {shown && (
                <div
                    className="pointer-events-none absolute top-10 whitespace-nowrap rounded-lg bg-ink px-3 py-2 text-sm leading-tight text-paper"
                    style={{ left: x(hover), transform: `translateX(${hover > points.length / 2 ? "calc(-100% - 10px)" : "10px"})` }}
                >
                    <span className="block text-paper/70">{formatDay(shown.day, long)}</span>
                    <span className="mt-0.5 block font-semibold tabular-nums">
                        {hover < PAST ? `${num(shown.value)} sold` : `${num(shown.low)} to ${num(shown.high)} expected`}
                    </span>
                </div>
            )}
        </div>
    );
}

function Slider({ label, value, display, min, max, onChange }) {
    return (
        <label className="block">
            <span className="flex items-baseline justify-between gap-4">
                <span className="text-[0.95rem] text-ink-soft">{label}</span>
                <span className="font-semibold tabular-nums text-ink">{display}</span>
            </span>
            <input
                type="range"
                min={min}
                max={max}
                value={value}
                aria-valuetext={display}
                onChange={(e) => onChange(Number(e.target.value))}
                className="demo-range mt-2"
                style={{ "--fill": `${((value - min) / (max - min)) * 100}%` }}
            />
        </label>
    );
}

function patternSentence({ values, startDay }) {
    const pattern = weekdayPattern(values, startDay);
    const best = pattern.indexOf(Math.max(...pattern));
    const lift = Math.round((pattern[best] - 1) * 100);
    return lift >= 8 ? `${WEEKDAYS[best]} sell ${lift}% more than an average day.` : "Sales are steady across the week.";
}

function Answer({ product, plan, stock, lead }) {
    if (product.isMoney) {
        return (
            <>
                <p className="text-2xl font-semibold leading-tight tracking-tight">{num(sum(product.future.slice(0, 14).map((f) => f.value)))} expected in 14 days</p>
                <p className="mt-2 leading-relaxed text-paper/75">Your file has amounts, not quantities. Add a Quantity column to plan stock as well.</p>
            </>
        );
    }
    if (plan.runsOut === null) {
        return (
            <>
                <p className="text-2xl font-semibold leading-tight tracking-tight">No order needed yet</p>
                <p className="mt-2 leading-relaxed text-paper/75">This stock lasts more than {HORIZON} days at the forecast rate.</p>
            </>
        );
    }
    const now = plan.orderBy === plan.today;
    return (
        <>
            <p className="text-2xl font-semibold leading-tight tracking-tight">
                Order {num(plan.quantity)} {now ? "now" : `by ${formatDay(plan.orderBy, long)}`}
            </p>
            <p className="mt-2 leading-relaxed text-paper/75">
                {stock === 0 ? "You have none left." : `Stock runs out on ${formatDay(plan.runsOut, long)}.`}{" "}
                {plan.daysShort > 0
                    ? `Even if you order now, the shelf is empty for about ${plan.daysShort} ${plan.daysShort === 1 ? "day" : "days"}.`
                    : `Delivery takes ${lead} ${lead === 1 ? "day" : "days"}, and this covers the two weeks after it arrives.`}
            </p>
        </>
    );
}

export default function SalesDemo() {
    const sample = useMemo(() => prepare(sampleSales()), []);
    const [data, setData] = useState({ products: sample, file: null });
    const [selected, setSelected] = useState(0);
    const [stocks, setStocks] = useState({});
    const [lead, setLead] = useState(3);
    const [message, setMessage] = useState(null);
    const [touched, setTouched] = useState(false);

    const root = useRef(null);
    const fileInput = useRef(null);
    const inView = useInView(root, { amount: 0.35 });
    const reduce = useReducedMotion();

    // Until someone touches the demo, it moves through the products by itself.
    useEffect(() => {
        if (touched || !inView || reduce || data.file) return;
        const t = setInterval(() => setSelected((i) => (i + 1) % data.products.length), 4500);
        return () => clearInterval(t);
    }, [touched, inView, reduce, data]);

    const product = data.products[selected];
    const stock = stocks[selected] ?? product.stock;
    const plan = product.isMoney ? null : planStock(product.future, stock, lead);

    const show = (products, file) => {
        setData({ products, file });
        setSelected(0);
        setStocks({});
        setLead(3);
    };

    const loadFile = async (file) => {
        if (!file) return;
        setTouched(true);
        try {
            if (file.size > 10 * 1024 * 1024) throw new SalesFileError("That file is over 10 MB. Try one with the last three months of sales.");
            const result = readSalesCsv(await file.text());
            show(prepare(result), file.name);
            setMessage({ text: `${num(result.rows)} rows read from ${file.name}${result.skipped ? `, ${num(result.skipped)} skipped` : ""}.` });
        } catch (err) {
            if (!(err instanceof SalesFileError)) console.error(err);
            setMessage({ error: true, text: err instanceof SalesFileError ? err.message : "That file couldn't be read. Try a CSV with Date, Item and Quantity columns." });
        }
    };

    const downloadSample = () => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([toCsv(sampleSales())], { type: "text/csv" }));
        a.download = "sample-sales.csv";
        a.click();
        URL.revokeObjectURL(a.href);
    };

    return (
        <div
            ref={root}
            onPointerDown={() => setTouched(true)}
            onKeyDown={() => setTouched(true)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
                e.preventDefault();
                loadFile(e.dataTransfer.files[0]);
            }}
            className="overflow-hidden rounded-2xl border border-line bg-white"
        >
            <div className="grid lg:grid-cols-[15rem_minmax(0,1fr)]">
                <div className="min-w-0 border-b border-line lg:border-b-0 lg:border-r">
                    <p className="px-5 pt-5 text-sm text-ink-soft">{data.file ? "Your best sellers" : "Sample supermarket"}</p>
                    <ul className="flex gap-1 overflow-x-auto p-3 [scrollbar-width:none] lg:flex-col" aria-label="Products">
                        {data.products.map((p, i) => {
                            const s = p.isMoney ? null : planStock(p.future, stocks[i] ?? p.stock, lead);
                            const days = s?.runsOut ? s.runsOut - s.today - 1 : null;
                            const urgent = s?.runsOut && s.orderBy - s.today <= 2;
                            return (
                                <li key={p.name} className="shrink-0">
                                    <button
                                        type="button"
                                        aria-pressed={i === selected}
                                        onClick={() => setSelected(i)}
                                        className={`w-full rounded-lg px-3 py-2.5 text-left transition-colors ${i === selected ? "bg-wing-tint" : "hover:bg-paper"}`}
                                    >
                                        <span className="block max-w-48 truncate font-medium text-ink">{p.name}</span>
                                        <span className={`mt-0.5 block text-sm tabular-nums ${urgent ? "font-medium text-ascent" : "text-ink-soft"}`}>
                                            {p.isMoney ? `${num(p.daily)} a day` : days === null ? "Plenty in stock" : days <= 0 ? "Runs out today" : `${days} ${days === 1 ? "day" : "days"} of stock`}
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </div>

                <div className="min-w-0 p-5 md:p-7">
                    <p className="min-h-6 text-ink-soft">
                        <span className="font-semibold text-ink">{product.name}.</span> {patternSentence(product)}
                    </p>
                    <div className="mt-4">
                        <SalesChart product={product} plan={plan} />
                    </div>

                    <div className="mt-6 grid gap-6 md:grid-cols-2 md:gap-8">
                        {!product.isMoney && (
                            <div className="space-y-5">
                                <Slider
                                    label={data.file ? "Set your stock on hand" : "Stock on hand"}
                                    value={stock}
                                    display={num(stock)}
                                    min={0}
                                    max={Math.max(1, product.stock, Math.ceil(product.daily * 21))}
                                    onChange={(v) => setStocks((s) => ({ ...s, [selected]: v }))}
                                />
                                <Slider label="Supplier delivers in" value={lead} display={`${lead} ${lead === 1 ? "day" : "days"}`} min={1} max={14} onChange={setLead} />
                            </div>
                        )}
                        <div className="min-h-40 rounded-xl bg-ink p-5 text-paper">
                            <Answer product={product} plan={plan} stock={stock} lead={lead} />
                        </div>
                    </div>
                    {product.error !== null && (
                        <p className="mt-5 text-sm leading-relaxed text-ink-soft">
                            How far to trust it: we hid the last 14 days, forecast them, and compared. It was off by {Math.round(product.error * 100)}% on average.
                        </p>
                    )}
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line bg-paper px-5 py-4 md:px-7">
                <input
                    ref={fileInput}
                    type="file"
                    accept=".csv,text/csv,.txt"
                    className="hidden"
                    onChange={(e) => {
                        loadFile(e.target.files[0]);
                        e.target.value = "";
                    }}
                />
                <button type="button" onClick={() => fileInput.current.click()} className="inline-flex h-11 items-center gap-2 rounded-lg bg-wing px-5 font-medium text-white transition-colors hover:bg-wing-deep">
                    <Upload className="size-4" /> Try your own sales file
                </button>
                {data.file ? (
                    <button
                        type="button"
                        onClick={() => {
                            show(sample, null);
                            setMessage(null);
                        }}
                        className="inline-flex items-center gap-1.5 font-medium text-ink link-underline"
                    >
                        <RotateCcw className="size-4" /> Back to the sample shop
                    </button>
                ) : (
                    <button type="button" onClick={downloadSample} className="inline-flex items-center gap-1.5 font-medium text-ink link-underline">
                        <Download className="size-4" /> See the file format
                    </button>
                )}
                <p aria-live="polite" className={`min-w-0 basis-full text-sm lg:basis-0 lg:grow ${message?.error ? "text-ascent" : "text-ink-soft"}`}>
                    {message?.text ?? "A CSV with date, item and quantity."} {!message?.error && "Your file stays in this browser. Nothing is uploaded."}
                </p>
            </div>
        </div>
    );
}
