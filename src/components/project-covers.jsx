import { AudioLines, Check, Image, Search } from "lucide-react";

// Drawn covers for projects without a public screenshot. Each shows what the project does.

const Stage = ({ children }) => (
    <span aria-hidden="true" className="flex size-full items-center justify-center bg-wing-tint/60 px-6">
        <span className="block w-full max-w-sm rounded-xl bg-white p-4 text-sm text-ink transition-transform duration-500 ease-out group-hover:-translate-y-1 sm:p-5">{children}</span>
    </span>
);

const Meter = ({ width }) => (
    <span className="block h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-wing-tint">
        <span className="block h-full rounded-full bg-wing" style={{ width }} />
    </span>
);

export function RecommendationCover() {
    return (
        <Stage>
            <span className="flex items-center gap-2 border-b border-line pb-3 text-ink-soft">
                <Search className="size-4" /> Similar items this customer may want
            </span>
            {[["Closest match, in stock", "94%"], ["Good match, high margin", "78%"], ["Good match, low stock", "52%"]].map(([name, width]) => (
                <span key={name} className="mt-3 flex items-center justify-between gap-4 font-medium">
                    {name} <Meter width={width} />
                </span>
            ))}
        </Stage>
    );
}

export function TherapyCover() {
    return (
        <Stage>
            <span className="block text-ink-soft">Suggested goal</span>
            <span className="mt-1 block text-base font-medium leading-snug">Follows a two-step instruction during play</span>
            <span className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
                <span className="text-ink-soft">Therapist decides</span>
                <span className="flex items-center gap-1.5 rounded-lg bg-wing px-3 py-1.5 font-medium text-white">
                    <Check className="size-4" strokeWidth={2.5} /> Approve
                </span>
            </span>
        </Stage>
    );
}

const wave = [30, 55, 42, 80, 62, 95, 70, 48, 88, 60, 36, 72, 50, 84, 58, 40, 66, 32];

export function VibeCover() {
    return (
        <Stage>
            <span className="flex h-16 items-center gap-1">
                {wave.map((h, i) => (
                    <span key={i} className="flex-1 rounded-full bg-wing" style={{ height: `${h}%` }} />
                ))}
            </span>
            <span className="mt-4 flex items-center gap-4 border-t border-line pt-3 text-ink-soft">
                <span className="flex items-center gap-1.5"><AudioLines className="size-4" /> Voice</span>
                <span className="flex items-center gap-1.5"><Image className="size-4" /> Photos</span>
                <span className="ml-auto font-medium text-ink">Event mood</span>
            </span>
        </Stage>
    );
}
