import { company } from "@/data/site";

export interface ContactData {
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
}

/* -------------------------------------------------------------------------- */
/*  Delphin Associates email design                                            */
/*  Matches the site: navy-black plate, polished gold, condensed uppercase     */
/*  display type, square corners, thin gold rules. Table layout + inline       */
/*  styles for Gmail / Outlook / Apple Mail. Logo is embedded via CID          */
/*  (public/logo-del-email.png, attached in app/api/contact/route.ts).         */
/* -------------------------------------------------------------------------- */

const C = {
    page: "#020408",
    card: "#05090E",
    panel: "#0A1018",
    line: "#1F2630",
    gold: "#E7AE30",
    goldLight: "#F7CD4C",
    goldDeep: "#9A5A06",
    paper: "#F5F2EB",
    muted: "#9AA1AB",
    dim: "#6B7280",
};
const DISPLAY = "'Barlow Condensed','Arial Narrow','Helvetica Neue',Arial,sans-serif";
const BODY = "'Barlow','Helvetica Neue',Helvetica,Arial,sans-serif";
const SITE_URL = "https://www.delphinassociates.com";
const LOGO = "cid:companylogo";

// Escape HTML to prevent XSS from form input
function escapeHtml(text: string) {
    if (!text) return "";
    const map: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
    return String(text).replace(/[&<>"']/g, (m) => map[m] || m);
}
const nl2br = (s: string) => s.replace(/\r?\n/g, "<br />");
const telHref = (phone: string) => "tel:" + phone.replace(/[^\d+]/g, "");

/* ---------- shared building blocks ---------- */

function eyebrow(text: string) {
    return `
        <table role="presentation" cellspacing="0" cellpadding="0" border="0">
            <tr>
                <td style="width:28px;vertical-align:middle;"><div style="width:28px;height:1px;background-color:${C.gold};font-size:0;line-height:0;"></div></td>
                <td style="padding-left:12px;font-family:${DISPLAY};font-size:12px;font-weight:600;letter-spacing:4px;text-transform:uppercase;color:${C.gold};">${text}</td>
            </tr>
        </table>`;
}

function heading(white: string, gold: string) {
    return `
        <h1 style="margin:16px 0 0;font-family:${DISPLAY};font-size:38px;line-height:1;font-weight:700;letter-spacing:0.5px;text-transform:uppercase;color:${C.paper};">
            ${white}<br /><span style="color:${C.gold};">${gold}</span>
        </h1>`;
}

function button(href: string, label: string, variant: "solid" | "outline" = "solid") {
    const solid = variant === "solid";
    return `
        <table role="presentation" cellspacing="0" cellpadding="0" border="0">
            <tr>
                <td bgcolor="${solid ? C.gold : C.card}" style="background-color:${solid ? C.gold : C.card};${solid ? `background-image:linear-gradient(115deg,${C.goldDeep} 0%,${C.gold} 40%,${C.goldLight} 60%,${C.gold} 100%);` : `border:1px solid ${C.gold};`}">
                    <a href="${href}" class="btn" style="display:inline-block;white-space:nowrap;padding:15px 30px;font-family:${DISPLAY};font-size:14px;font-weight:700;letter-spacing:3px;text-transform:uppercase;text-decoration:none;color:${solid ? C.page : C.gold};">${label}&nbsp;&nbsp;&#8599;</a>
                </td>
            </tr>
        </table>`;
}

function header() {
    return `
        <!-- gold rule -->
        <tr>
            <td bgcolor="${C.gold}" style="height:4px;font-size:0;line-height:0;background-color:${C.gold};background-image:linear-gradient(90deg,${C.goldDeep},${C.goldLight},${C.gold},${C.goldDeep});">&nbsp;</td>
        </tr>
        <!-- logo + wordmark -->
        <tr>
            <td style="padding:32px 40px 28px;background-color:${C.card};">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                    <tr>
                        <td style="vertical-align:middle;">
                            <img src="${LOGO}" alt="Delphin Associates" width="64" height="64" style="display:block;width:64px;height:64px;border:0;" />
                        </td>
                        <td style="vertical-align:middle;padding-left:16px;">
                            <div style="font-family:${DISPLAY};font-size:24px;line-height:1;font-weight:700;letter-spacing:5px;text-transform:uppercase;color:${C.paper};">Delphin</div>
                            <div style="margin-top:6px;font-family:${DISPLAY};font-size:11px;line-height:1;font-weight:600;letter-spacing:7px;text-transform:uppercase;color:${C.gold};">Associates</div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
        <tr><td style="height:1px;font-size:0;line-height:0;background-color:${C.line};">&nbsp;</td></tr>`;
}

function footer() {
    const phones = company.phones
        .map((p) => `<a href="${p.href}" style="color:${C.paper};text-decoration:none;">${p.label}</a>`)
        .join(`&nbsp;&nbsp;<span style="color:${C.dim};">/</span>&nbsp;&nbsp;`);
    const emails = company.emails
        .map((e) => `<a href="mailto:${e}" style="color:${C.paper};text-decoration:none;">${e}</a>`)
        .join("<br />");
    const label = (t: string) =>
        `<div style="font-family:${DISPLAY};font-size:11px;font-weight:600;letter-spacing:3px;text-transform:uppercase;color:${C.gold};padding-bottom:6px;">${t}</div>`;
    return `
        <tr><td style="height:1px;font-size:0;line-height:0;background-color:${C.line};">&nbsp;</td></tr>
        <tr>
            <td style="padding:32px 40px 12px;background-color:${C.panel};">
                <div style="font-family:${DISPLAY};font-size:26px;line-height:1;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:${C.paper};">
                    We create <span style="color:${C.gold};">comfort.</span>
                </div>
                <div style="margin-top:8px;font-family:${DISPLAY};font-size:12px;letter-spacing:4px;text-transform:uppercase;color:${C.muted};">Civil Engineers &amp; Contractors &middot; Since ${company.since}</div>
            </td>
        </tr>
        <tr>
            <td style="padding:20px 40px 32px;background-color:${C.panel};font-family:${BODY};font-size:13px;line-height:1.7;color:${C.muted};">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                    <tr>
                        <td style="padding-bottom:16px;">${label("Visit")}${company.address}</td>
                    </tr>
                    <tr>
                        <td style="padding-bottom:16px;">${label("Call")}${phones}</td>
                    </tr>
                    <tr>
                        <td style="padding-bottom:16px;">${label("Write")}${emails}</td>
                    </tr>
                    <tr>
                        <td>${label("Hours")}${company.hours}</td>
                    </tr>
                </table>
            </td>
        </tr>
        <tr>
            <td style="padding:18px 40px;background-color:${C.page};font-family:${DISPLAY};font-size:11px;letter-spacing:3px;text-transform:uppercase;color:${C.dim};">
                <a href="${SITE_URL}" style="color:${C.gold};text-decoration:none;">delphinassociates.com</a>
                &nbsp;&middot;&nbsp; Chennai &middot; Tamil Nadu
            </td>
        </tr>`;
}

function shell(title: string, preheader: string, rows: string) {
    return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="dark" />
    <meta name="supported-color-schemes" content="dark" />
    <title>${title}</title>
    <link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500&family=Barlow+Condensed:wght@600;700&display=swap" rel="stylesheet" />
    <style>
        :root { color-scheme: dark; }
        body { margin:0; padding:0; background-color:${C.page}; -webkit-text-size-adjust:100%; }
        a { color:${C.gold}; }
        @media (max-width: 620px) {
            .px { padding-left:24px !important; padding-right:24px !important; }
            h1 { font-size:30px !important; }
            .btn { padding:13px 16px !important; letter-spacing:2px !important; font-size:13px !important; }
        }
    </style>
</head>
<body style="margin:0;padding:0;background-color:${C.page};">
    <!-- preview text -->
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${preheader}&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" bgcolor="${C.page}" style="background-color:${C.page};">
        <tr>
            <td align="center" style="padding:32px 12px;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" style="width:100%;max-width:600px;background-color:${C.card};border:1px solid ${C.line};">
                    ${header()}
                    ${rows}
                    ${footer()}
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;
}

/* ---------- client confirmation ---------- */

export function getClientEmailHTML(data: ContactData) {
    const name = escapeHtml(data.name || "there");
    const message = nl2br(escapeHtml(data.message || ""));
    const firstName = escapeHtml((data.name || "there").trim().split(/\s+/)[0]);

    const rows = `
        <tr>
            <td class="px" style="padding:40px 40px 8px;background-color:${C.card};">
                ${eyebrow("Message received")}
                ${heading(`Thank you,`, `${firstName}.`)}
                <p style="margin:24px 0 0;font-family:${BODY};font-size:16px;line-height:1.7;color:#C9CDD3;">
                    Hi ${name}, thank you for reaching out to <strong style="color:${C.paper};">Delphin Associates</strong>.
                    We have your message and one of our engineers will get back to you shortly, usually within one working day.
                </p>
            </td>
        </tr>
        <tr>
            <td class="px" style="padding:28px 40px 8px;background-color:${C.card};">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color:${C.panel};">
                    <tr>
                        <td style="width:3px;background-color:${C.gold};font-size:0;line-height:0;">&nbsp;</td>
                        <td style="padding:22px 24px;">
                            <div style="font-family:${DISPLAY};font-size:11px;font-weight:600;letter-spacing:4px;text-transform:uppercase;color:${C.gold};">Your message</div>
                            <div style="margin-top:10px;font-family:${BODY};font-size:15px;line-height:1.7;color:${C.paper};">${message}</div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
        <tr>
            <td class="px" style="padding:28px 40px 8px;background-color:${C.card};">
                <div style="font-family:${DISPLAY};font-size:12px;font-weight:600;letter-spacing:4px;text-transform:uppercase;color:${C.muted};padding-bottom:14px;">What happens next</div>
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                    ${[
                        ["01", "We review your requirements and the site details you shared."],
                        ["02", "An engineer calls you to discuss scope, timeline and budget."],
                        ["03", "We share a clear, itemised proposal, with no hidden costs."],
                    ]
                        .map(
                            ([n, t]) => `
                    <tr>
                        <td style="width:44px;vertical-align:top;padding:0 0 14px;font-family:${DISPLAY};font-size:20px;font-weight:700;color:${C.gold};">${n}</td>
                        <td style="vertical-align:top;padding:2px 0 14px;font-family:${BODY};font-size:15px;line-height:1.6;color:#C9CDD3;border-bottom:1px solid ${C.line};">${t}</td>
                    </tr>`
                        )
                        .join("")}
                </table>
            </td>
        </tr>
        <tr>
            <td class="px" style="padding:28px 40px 44px;background-color:${C.card};">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                    <tr>
                        <td style="padding-right:12px;padding-bottom:10px;">${button(SITE_URL + "/projects", "View our work")}</td>
                        <td style="padding-bottom:10px;">${button(company.phones[0].href, "Call us", "outline")}</td>
                    </tr>
                </table>
            </td>
        </tr>`;

    return shell(
        "We received your message — Delphin Associates",
        "Thank you for contacting Delphin Associates. Our team will get back to you shortly.",
        rows
    );
}

/* ---------- admin notification ---------- */

export function getAdminEmailHTML(data: ContactData) {
    const name = escapeHtml(data.name || "N/A");
    const email = escapeHtml(data.email || "N/A");
    const phone = escapeHtml(data.phone || "N/A");
    const subject = escapeHtml(data.subject || "General enquiry");
    const message = nl2br(escapeHtml(data.message || "N/A"));
    const replyHref = `mailto:${encodeURIComponent(data.email || "")}?subject=${encodeURIComponent("Re: " + (data.subject || "Your enquiry"))}`;
    const received = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });

    const field = (label: string, value: string, last = false) => `
        <tr>
            <td style="padding:16px 0;${last ? "" : `border-bottom:1px solid ${C.line};`}">
                <div style="font-family:${DISPLAY};font-size:11px;font-weight:600;letter-spacing:4px;text-transform:uppercase;color:${C.gold};">${label}</div>
                <div style="margin-top:6px;font-family:${BODY};font-size:16px;line-height:1.6;color:${C.paper};">${value}</div>
            </td>
        </tr>`;

    const rows = `
        <tr>
            <td class="px" style="padding:40px 40px 8px;background-color:${C.card};">
                ${eyebrow("Website enquiry")}
                ${heading("New contact", "submission.")}
                <p style="margin:18px 0 0;font-family:${DISPLAY};font-size:12px;letter-spacing:3px;text-transform:uppercase;color:${C.muted};">Received ${escapeHtml(received)} IST</p>
            </td>
        </tr>
        <tr>
            <td class="px" style="padding:24px 40px 8px;background-color:${C.card};">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color:${C.panel};">
                    <tr>
                        <td style="width:3px;background-color:${C.gold};font-size:0;line-height:0;">&nbsp;</td>
                        <td style="padding:6px 24px;">
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                                ${field("Name", name)}
                                ${field("Email", `<a href="mailto:${email}" style="color:${C.gold};text-decoration:none;">${email}</a>`)}
                                ${field("Phone", data.phone ? `<a href="${telHref(data.phone)}" style="color:${C.gold};text-decoration:none;">${phone}</a>` : phone)}
                                ${field("Subject", subject)}
                                ${field("Message", message, true)}
                            </table>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
        <tr>
            <td class="px" style="padding:28px 40px 44px;background-color:${C.card};">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                    <tr>
                        <td style="padding-right:12px;padding-bottom:10px;">${button(replyHref, "Reply by email")}</td>
                        ${data.phone ? `<td style="padding-bottom:10px;">${button(telHref(data.phone), "Call now", "outline")}</td>` : ""}
                    </tr>
                </table>
            </td>
        </tr>`;

    return shell(
        `New enquiry from ${name} — Delphin Associates`,
        `New enquiry from ${name}: ${escapeHtml((data.subject || data.message || "").slice(0, 80))}`,
        rows
    );
}
