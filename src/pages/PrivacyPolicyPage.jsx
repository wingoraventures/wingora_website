import { Link } from "react-router-dom";
import LegalPage, { CONTACT_EMAIL, CONTACT_PHONE } from "../components/legal-page";

export default function PrivacyPolicyPage() {
    return (
        <LegalPage
            title="Privacy policy"
            path="/privacy-policy"
            updated="12 December 2026"
            description="How Wingora Ventures collects, uses, shares and protects personal information, including data from our website and from WhatsApp, Instagram and Facebook messaging."
            intro="This policy explains what personal information Wingora Ventures collects, why we collect it, who we share it with, and the choices you have. It covers this website and the messaging and automation services we run, including on WhatsApp, Instagram and Facebook."
        >
            <h2>Who we are</h2>
            <p>
                Wingora Ventures ("Wingora", "we", "us") is a business intelligence and AI automation company based in India. For any privacy question or
                request, contact us at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or {CONTACT_PHONE}.
            </p>

            <h2>Information we collect</h2>
            <h3>Information you give us</h3>
            <ul>
                <li><strong>Contact form:</strong> your name, email address, phone number, type of business and the message you write.</li>
                <li><strong>Newsletter:</strong> your email address.</li>
                <li><strong>Direct messages and calls:</strong> when you contact us by email, phone, WhatsApp, Instagram or Facebook, we receive your name or profile name, your phone number or account handle, and the content of your messages.</li>
            </ul>

            <h3>Information from Meta platforms</h3>
            <p>
                We build and run messaging automations on the WhatsApp Business Platform, Instagram and Facebook Messenger, for ourselves and for the
                businesses we work with. When you message a business through one of these automations, or connect a Meta account to a tool we provide,
                we may receive:
            </p>
            <ul>
                <li>your public profile name and profile ID, or your WhatsApp phone number;</li>
                <li>the messages, images and files you send, and the replies sent to you;</li>
                <li>basic message details, such as time sent and delivery status;</li>
                <li>if a business connects its own Facebook Page, Instagram account or WhatsApp Business account, the page or account details and access tokens Meta provides for that connection.</li>
            </ul>
            <p>
                We only request the permissions a service needs. We use this data to deliver and reply to messages and to run the service the business
                asked for. We do not sell it, use it for advertising, or use it to build profiles for anyone else, and we handle it in line with the Meta
                Platform Terms.
            </p>

            <h3>Information collected automatically</h3>
            <p>
                This website does not use advertising or analytics cookies or tracking pixels. Our hosting provider (Vercel) keeps standard server logs,
                such as IP address, browser type and the pages requested, to run and secure the site. Fonts are loaded from Google Fonts, which receives
                your IP address when the page loads.
            </p>

            <h2>How we use information</h2>
            <ul>
                <li>to reply to your enquiry and discuss or provide our services;</li>
                <li>to send the newsletter you subscribed to (email us at any time to unsubscribe);</li>
                <li>to run messaging automations, reply to customers and hand conversations to a person when needed, on behalf of the businesses we serve;</li>
                <li>to keep our services secure, fix problems and meet legal obligations.</li>
            </ul>

            <h2>Data we process for our clients</h2>
            <p>
                When we build or run a system for a business, that business decides what customer data is collected and why, and we process it on their
                instructions. Their own privacy policy also applies. If you are a customer of one of those businesses, you can contact them or us to make a
                request, and we will help them respond.
            </p>

            <h2>Who we share information with</h2>
            <p>We do not sell personal information. We share it only with service providers that help us run our services, and only as needed:</p>
            <ul>
                <li><strong>Supabase</strong>, which stores our database (contact messages, subscribers and leads);</li>
                <li><strong>Twilio SendGrid</strong>, which sends confirmation and newsletter emails;</li>
                <li><strong>Vercel</strong>, which hosts this website;</li>
                <li><strong>Meta</strong> (WhatsApp, Instagram, Facebook), which carries messages sent through those apps;</li>
                <li>AI service providers that power an automation, only to generate replies or process the content involved.</li>
            </ul>
            <p>
                We may also disclose information if the law requires it, or to protect the rights and safety of our users, our clients or Wingora. Some of
                these providers store data outside India; we use providers with appropriate security measures in place.
            </p>

            <h2>How long we keep information</h2>
            <ul>
                <li>Contact form messages and business leads: up to 24 months after our last contact with you.</li>
                <li>Newsletter subscriptions: until you unsubscribe.</li>
                <li>Messaging data handled for a client: for as long as that client's service needs it, or until the client or you ask us to delete it.</li>
            </ul>
            <p>We may keep some records longer where the law requires it, such as invoices and tax records.</p>

            <h2>Your rights</h2>
            <p>
                Under India's Digital Personal Data Protection Act, 2023 and other laws that may apply to you, you can ask us to tell you what personal
                information we hold about you, correct or update it, delete it, or withdraw consent you have given. To delete your data, follow the steps
                on our <Link to="/data-deletion">data deletion page</Link>. We respond to requests within 30 days.
            </p>

            <h2>Security</h2>
            <p>
                We protect information with access controls, encrypted connections (HTTPS) and database rules that limit who can read each table. Only
                our team members who need the information can access it. No system is completely secure, so we cannot guarantee absolute security.
            </p>

            <h2>Children</h2>
            <p>Our services are meant for businesses and are not directed at children under 18. We do not knowingly collect their personal information.</p>

            <h2>Changes to this policy</h2>
            <p>We may update this policy. We will post the new version on this page and change the date at the top.</p>

            <h2>Contact and grievances</h2>
            <p>
                For questions, requests or complaints about your personal information, contact our grievance officer, Ajay CK, at{" "}
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or {CONTACT_PHONE}.
            </p>
        </LegalPage>
    );
}
