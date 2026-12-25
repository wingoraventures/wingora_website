import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Check, MessageCircle, RotateCcw } from "lucide-react";
import { chatFlows } from "../data/chatFlows";
import { whatsappLink } from "../data/site";

const ease = [0.22, 1, 0.36, 1];

function Bubble({ from, children }) {
    return (
        <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease }}
            className={`max-w-[85%] rounded-2xl px-3.5 py-2 leading-snug ${
                from === "visitor" ? "self-end rounded-br-sm bg-wing text-white" : "self-start rounded-bl-sm bg-white text-ink"
            }`}
        >
            {children}
        </motion.p>
    );
}

// The visitor plays the customer; the record on the right fills in as they answer.
export default function ChatDemo() {
    const [flowIndex, setFlowIndex] = useState(0);
    const [picked, setPicked] = useState([]);
    const [typing, setTyping] = useState(false);
    const [touched, setTouched] = useState(false);

    const root = useRef(null);
    const log = useRef(null);
    const inView = useInView(root, { amount: 0.4 });
    const reduce = useReducedMotion();

    const flow = chatFlows[flowIndex];
    const done = picked.length === flow.steps.length;
    const answered = typing ? picked.length - 1 : picked.length; // steps the assistant has replied to

    const start = (i) => {
        setFlowIndex(i);
        setPicked([]);
        setTyping(false);
    };
    const choose = (choice) => {
        setPicked((p) => [...p, choice]);
        setTyping(!reduce);
    };

    useEffect(() => {
        if (!typing) return;
        const t = setTimeout(() => setTyping(false), 1000);
        return () => clearTimeout(t);
    }, [typing, picked]);

    // Until someone touches the demo, it plays through each business by itself.
    useEffect(() => {
        if (touched || !inView || reduce || typing) return;
        const t = setTimeout(
            () => {
                if (done) start((flowIndex + 1) % chatFlows.length);
                else choose(flow.steps[picked.length].choices[0]);
            },
            done ? 5000 : 2200,
        );
        return () => clearTimeout(t);
    });

    useEffect(() => {
        log.current?.scrollTo({ top: log.current.scrollHeight, behavior: reduce ? "auto" : "smooth" });
    }, [picked, typing, reduce]);

    return (
        <div ref={root} onPointerDown={() => setTouched(true)} onKeyDown={() => setTouched(true)} className="overflow-hidden rounded-2xl border border-line bg-white">
            <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-4 md:px-7">
                <span className="mr-2 text-ink-soft">You're messaging a</span>
                {chatFlows.map((f, i) => (
                    <button
                        key={f.id}
                        type="button"
                        aria-pressed={i === flowIndex}
                        onClick={() => start(i)}
                        className={`h-10 rounded-lg px-4 font-medium transition-colors ${i === flowIndex ? "bg-ink text-paper" : "bg-paper text-ink-soft hover:text-ink"}`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            <div className="grid md:grid-cols-2">
                <div className="flex h-[31rem] flex-col md:h-[35rem] bg-wing-tint/60">
                    <p className="border-b border-line bg-white px-5 py-3 md:px-7">
                        <span className="block font-semibold leading-tight text-ink">{flow.business}</span>
                        <span className="text-sm text-ink-soft">Answered by the assistant</span>
                    </p>
                    <div ref={log} data-lenis-prevent className="flex flex-1 flex-col gap-2 overflow-y-auto px-5 py-4 md:px-7" aria-live="polite">
                        {flow.steps.slice(0, answered + 1).map((step, i) => (
                            <div key={`${flow.id}-${i}`} className="contents">
                                <Bubble from="bot">{step.bot}</Bubble>
                                {picked[i] && <Bubble from="visitor">{picked[i].say}</Bubble>}
                            </div>
                        ))}
                        {typing && (
                            <span className="flex gap-1 self-start rounded-2xl rounded-bl-sm bg-white px-4 py-3.5" aria-label="Typing">
                                {[0, 1, 2].map((d) => (
                                    <span key={d} className="size-1.5 animate-bounce rounded-full bg-ink-soft/60" style={{ animationDelay: `${d * 0.15}s` }} />
                                ))}
                            </span>
                        )}
                        {done && !typing && <Bubble from="bot">{flow.end}</Bubble>}
                    </div>
                    <div className="min-h-[7.75rem] border-t border-line bg-white px-5 py-4 md:px-7">
                        {done ? (
                            <button type="button" onClick={() => start(flowIndex)} className="inline-flex h-11 items-center gap-2 rounded-lg border border-line px-4 font-medium text-ink hover:border-ink/30">
                                <RotateCcw className="size-4" /> Try different answers
                            </button>
                        ) : (
                            <>
                                <p className="text-sm text-ink-soft">Choose your reply</p>
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {flow.steps[picked.length].choices.map((c) => (
                                        <button
                                            key={c.say}
                                            type="button"
                                            disabled={typing}
                                            onClick={() => choose(c)}
                                            className="min-h-10 rounded-lg border border-wing/40 px-3.5 py-1.5 text-left font-medium text-wing transition-colors hover:bg-wing-tint disabled:opacity-40"
                                        >
                                            {c.say}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div className="flex flex-col border-t border-line p-5 md:border-l md:border-t-0 md:p-7">
                    <p className="font-semibold text-ink">What your team sees</p>
                    <dl className="mt-3 divide-y divide-line border-y border-line">
                        {flow.steps.map((_, i) => {
                            const [label, value] = picked[i]?.record ?? [];
                            return (
                                <div key={`${flow.id}-${i}`} className="flex min-h-12 items-center justify-between gap-4">
                                    {value ? (
                                        <>
                                            <dt className="text-ink-soft">{label}</dt>
                                            <motion.dd key={value} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-right font-medium text-ink">
                                                {value}
                                            </motion.dd>
                                        </>
                                    ) : (
                                        <>
                                            <dt className="sr-only">Not answered yet</dt>
                                            <dd aria-hidden="true" className="h-2 w-28 rounded-full bg-ink/5" />
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </dl>

                    <p className="mt-7 font-semibold text-ink">What the assistant did</p>
                    <ul className="mt-3 min-h-36 space-y-2">
                        {[...picked.map((p) => p.work), ...(done && !typing ? [flow.handoff] : [])].map((w, i) => (
                            <motion.li key={`${flow.id}-${i}-${w}`} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }} className="flex items-center gap-2.5 text-ink">
                                <Check className="size-4 shrink-0 text-wing" strokeWidth={2.5} /> {w}
                            </motion.li>
                        ))}
                        {!picked.length && <li className="text-ink-soft">Reply to the chat and this fills in.</li>}
                    </ul>

                    <div className="mt-auto border-t border-line pt-5">
                        <p className="text-sm leading-relaxed text-ink-soft">This is a scripted sample. Yours would use your own products, prices, calendar and CRM.</p>
                        <a
                            href={whatsappLink(`Hi Wingora, I tried the ${flow.label.toLowerCase()} chat demo and want something like it for my business.`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex h-11 items-center gap-2 rounded-lg bg-wing px-5 font-medium text-white transition-colors hover:bg-wing-deep"
                        >
                            <MessageCircle className="size-4" /> Ask us for one on WhatsApp
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
