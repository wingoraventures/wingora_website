import Navbar from "./navbar";
import Footer from "./footer";
import PageMeta from "./page-meta";

export const CONTACT_EMAIL = "wingoraventures@gmail.com";
export const CONTACT_PHONE = "+91 9544643754";

// Shared layout for the privacy policy and data deletion pages.
export default function LegalPage({ title, path, description, updated, intro, children }) {
    return (
        <>
            <PageMeta title={title} path={path} description={description} />
            <Navbar />
            <main>
                <section className="relative -mt-16 overflow-hidden pt-16">
                    <div aria-hidden="true" className="absolute inset-0 grid-paper grid-fade" />
                    <div className="relative mx-auto max-w-3xl px-5 pb-10 pt-16 md:px-8 md:pt-24">
                        <h1 className="text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">{title}</h1>
                        <p className="mt-4 text-sm text-ink-soft">Last updated {updated}</p>
                        <p className="mt-5 text-lg leading-relaxed text-ink-soft">{intro}</p>
                    </div>
                </section>
                <article className="legal mx-auto max-w-3xl px-5 pb-28 md:px-8">{children}</article>
            </main>
            <Footer />
        </>
    );
}
