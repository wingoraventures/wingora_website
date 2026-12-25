import SectionTitle from "../components/section-title";
import SalesDemo from "../components/sales-demo";
import ChatDemo from "../components/chat-demo";

const areas = [
    {
        id: "demo-sales",
        title: "Data intelligence and business growth",
        line: "Pick a product and move the sliders. The forecast and the order date are worked out as you go.",
        Demo: SalesDemo,
    },
    {
        id: "demo-chat",
        title: "Intelligent customer relationships",
        line: "You're the customer. Reply to the chat and watch the enquiry turn into a lead your team can act on.",
        Demo: ChatDemo,
    },
];

export default function CoreAreas() {
    return (
        <section id="what-we-do" className="mx-auto max-w-6xl px-5 py-24 md:px-8 md:py-32">
            <SectionTitle title="Try what we build" description="We help businesses do two things. Both are running below, so test them yourself." />
            {areas.map((area) => (
                <div key={area.id} id={area.id} className="mt-16">
                    <h3 className="text-2xl font-semibold leading-tight tracking-tight text-ink">{area.title}</h3>
                    <p className="mb-6 mt-2 max-w-2xl text-lg leading-relaxed text-ink-soft">{area.line}</p>
                    <area.Demo />
                </div>
            ))}
        </section>
    );
}
