import { Link } from "react-router-dom";
import LegalPage, { CONTACT_EMAIL, CONTACT_PHONE } from "../components/legal-page";

const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Data deletion request")}`;

export default function DataDeletionPage() {
    return (
        <LegalPage
            title="Data deletion"
            path="/data-deletion"
            updated="12 December 2026"
            description="How to ask Wingora Ventures to delete your personal data, including data received through WhatsApp, Instagram and Facebook."
            intro="You can ask us to delete the personal data we hold about you at any time. This includes data from our website and data we received through WhatsApp, Instagram or Facebook."
        >
            <h2>How to request deletion</h2>
            <ol>
                <li>
                    Email <a href={mailto}>{CONTACT_EMAIL}</a> with the subject <strong>"Data deletion request"</strong>, or send the same request on
                    WhatsApp to {CONTACT_PHONE}.
                </li>
                <li>
                    Tell us how you contacted us or used our service, so we can find your data: for example the email address or phone number you used,
                    your Instagram or Facebook name, or the business you were messaging.
                </li>
                <li>We may ask you to confirm the request from that same email address, phone number or account, so nobody else can delete your data.</li>
            </ol>

            <h2>If you used a Facebook or Instagram login</h2>
            <p>If you connected your Facebook or Instagram account to one of our apps, you can also remove the app yourself:</p>
            <ol>
                <li>Open Facebook and go to <strong>Settings and privacy → Settings</strong>.</li>
                <li>Open <strong>Apps and websites</strong> (in some versions this is under <strong>Accounts Centre → Your information and permissions</strong>).</li>
                <li>Find the Wingora app, select <strong>Remove</strong>, and confirm.</li>
            </ol>
            <p>Removing the app stops any further access. To delete data we already received, also send us a request as described above.</p>

            <h2>What happens next</h2>
            <ul>
                <li>We confirm we have received your request within 3 working days.</li>
                <li>We delete your personal data from our database, messaging tools and email lists within 30 days, and tell you when it is done.</li>
                <li>
                    We may keep a small amount of information where the law requires it, such as invoices and tax records, or where it is needed to
                    resolve a dispute. That information is kept only as long as required and is not used for anything else.
                </li>
                <li>
                    If we hold your data on behalf of a business we work with, we let that business know and delete it on their instructions, unless they
                    are legally required to keep it.
                </li>
            </ul>

            <h2>Stopping emails only</h2>
            <p>
                To stop receiving our newsletter without deleting anything else, email <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Unsubscribe")}`}>{CONTACT_EMAIL}</a>{" "}
                with the subject "Unsubscribe" and we will remove you.
            </p>

            <p className="mt-10">
                For more about how we handle personal data, read our <Link to="/privacy-policy">privacy policy</Link>.
            </p>
        </LegalPage>
    );
}
