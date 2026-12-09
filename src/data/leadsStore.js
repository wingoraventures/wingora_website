// Leads now live in the Supabase `leads` table (see supabase/migrations).
// The old version of the /leads page kept them in localStorage; these helpers
// let the page find those and move them into the database once.

const BROWSER_LEADS_KEY = "wingora_leads_v1";
const OLD_SIGNED_IN_KEY = "wingora_leads_signed_in";

export function loadBrowserLeads() {
    try {
        const raw = localStorage.getItem(BROWSER_LEADS_KEY);
        const leads = raw ? JSON.parse(raw) : [];
        return Array.isArray(leads) ? leads.filter((l) => l?.name && l?.whatsapp) : [];
    } catch {
        return [];
    }
}

export function clearBrowserLeads() {
    try {
        localStorage.removeItem(BROWSER_LEADS_KEY);
        localStorage.removeItem(OLD_SIGNED_IN_KEY);
    } catch {
        // Storage blocked; nothing to clear.
    }
}

export function leadsToCsv(leads) {
    const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [["Name", "WhatsApp", "Status", "Notes", "Added", "Updated"]];
    for (const l of leads) rows.push([l.name, l.whatsapp, l.status, l.notes, l.created_at, l.updated_at]);
    return rows.map((r) => r.map(cell).join(",")).join("\n");
}
