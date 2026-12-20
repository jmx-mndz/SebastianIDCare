# Sebastian ID Care — Website & GHL Sub-Account Setup Guide

Prepared by Jonathan Mendoza · December 2026

This guide covers launching the new website and setting up the separate **Sebastian ID Care** sub-account in GHL: phone and A2P, forms, pipeline, automations, AI agents, reviews and reporting. Work through it in order. The ⚠ items need Dr. Thomas's approval before you do them.

---

## 0. What we know before starting

| Item | Value |
|---|---|
| Legal name | Sebastian Id Care LLC (NPI 1497125413, Infectious Disease) |
| Owner | Aisha Q. Thomas, MD |
| Address | 7955 Bay St, Suite 2, Sebastian, FL 32958 |
| Office phone / fax | (772) 388-9155 / (772) 388-9154 |
| Hours | Mon–Fri 8:30am–4:30pm, Sat–Sun closed |
| Domain | sebastianinfectiousdiseases.com |
| Booking / EHR | Tebra (practice key `k_1_46402`). **Keep it.** Tebra already sends appointment texts from the office number. |
| Socials | Facebook, Instagram @sebastianidcare, YouTube @adminsebastianidcare6443 |
| HIPAA | Agency HIPAA package is active; BAA signed Dec 8, 2026 (signed as "Libre Aesthetics and Wellness") |

**Important finding:** the current ID Care website runs on GHL location `XTw62xHylj5Ybk9DFjjF`, the same location ID as LIBRE's website webhook. **The ID Care site lives inside the LIBRE sub-account.** That's what this guide untangles.

**Division of work:**
- **Tebra:** booking, medical records, appointment reminders, billing.
- **GHL:** website leads, call-backs, missed calls, social DMs, review requests, follow-up, reporting.
- **Website:** static site on GitHub Pages, same setup as LIBRE.

---

## 1. Create the sub-account

1. **Agency view → Sub-Accounts → + Create Sub-Account → Blank.**
2. Fill in:
   - Business name: `Sebastian ID Care`
   - Legal business name: `Sebastian Id Care LLC`
   - Address: `7955 Bay St, Suite 2, Sebastian, FL 32958`
   - Phone: `(772) 388-9155` · Website: `https://sebastianinfectiousdiseases.com`
   - Time zone: **America/New_York (Eastern)**
   - Industry: Medical / Healthcare
3. **Agency → Sub-Accounts → Sebastian ID Care → Advanced Settings → HIPAA → ON.** This is permanent, and that's correct for a medical practice.
4. ⚠ **Ask GHL support (one message):** *"Our agency BAA was signed under Libre Aesthetics and Wellness. Does it cover a second, separately owned LLC (Sebastian Id Care LLC, same owner) in the same agency, or should the owner sign an additional BAA?"* Save their answer with the BAA copy.
5. Check **Agency → Billing**: Starter allows 3 sub-accounts. LIBRE plus ID Care leaves one slot free (for MedSpa MD Group, if it goes here).
6. **Settings → Business Profile:** upload the logo (`assets/img/brand/logo.webp`), and set the business email to a practice address. Don't use the Gmail address as the sender (see section 4).

## 2. Users and security

| User | Role | Notes |
|---|---|---|
| Dr. Aisha Thomas | Admin | Owner |
| Jonathan Mendoza | Admin | Builder |
| Front desk (name TBD) | User | Contacts, conversations, opportunities. No settings, no exports. |

- Turn on **MFA** for every user (HIPAA requires it).
- **Don't add LIBRE staff** unless Dr. Thomas asks. Each practice's patient list stays separate.
- Under each user's **Permissions**, turn off "Export contacts" for non-admins.

## 3. Phone number, calls and A2P

### 3.1 Number
1. **Settings → Phone Numbers → Add Number**, area code **772** (local).
2. **Forward calls to** the office line `+17723889155`.
3. Call settings: turn on **missed-call text-back** (workflow in 5.3). Turn **call recording OFF** for now. Florida requires every party's consent to record, so it needs Dr. Thomas's decision and a recorded disclosure first ⚠.
4. When the number is live, put it on the website. In `js/config.js` set `textPhone` / `textPhoneHref` to show a "Text us" link in the top bar, or replace `phone` if she wants it to be the main number ⚠.

### 3.2 A2P 10DLC registration (Trust Center)
**Prerequisite:** the new website must be live with `privacy.html` and `terms.html` before you submit.

**Brand**
- Legal name: Sebastian Id Care LLC · EIN: ⚠ get it from the IRS letter (the name must match exactly)
- Type: Private for-profit LLC · Vertical: Healthcare
- Address: 7955 Bay St, Suite 2, Sebastian, FL 32958
- Contact: Dr. Aisha Thomas, with her email and phone

**Campaign**
- Use case: **Customer Care** (or Mixed: customer care + account notifications)
- Description: *Sebastian ID Care, an infectious disease medical practice, sends text messages to people who request an appointment on our website or opt in with our staff. Messages include appointment request confirmations, call-back scheduling, responses to their questions, new-patient paperwork links and review requests after a visit. No marketing or promotional messages.*
- Opt-in: *Users opt in by checking an unchecked SMS consent box on the appointment request form at https://sebastianinfectiousdiseases.com/#contact. The box shows the program name, message frequency, "Msg & data rates may apply", STOP/HELP instructions and links to the Privacy Policy and SMS Terms. Consent is not a condition of care.*
- Privacy: `https://sebastianinfectiousdiseases.com/privacy.html` · Terms: `https://sebastianinfectiousdiseases.com/terms.html`
- Sample messages:
  1. `Sebastian ID Care: Hi Maria, we received your appointment request. Our team will call you during office hours (Mon-Fri 8:30am-4:30pm). Reply STOP to opt out.`
  2. `Sebastian ID Care: Sorry we missed your call. How can we help? You can also book online: [link]. Reply STOP to opt out.`
  3. `Sebastian ID Care: Thank you for visiting us today. Would you share your experience? [review link] Reply STOP to opt out.`
- Opt-out: STOP, UNSUBSCRIBE, CANCEL, END, QUIT · Help: HELP
- Opt-out reply: `Sebastian ID Care: You're unsubscribed and won't receive more texts. Call (772) 388-9155 for help.`
- Help reply: `Sebastian ID Care: For help call (772) 388-9155, Mon-Fri 8:30am-4:30pm. Msg & data rates may apply. Reply STOP to opt out. In an emergency call 911.`

**Rule for every text:** start with "Sebastian ID Care:", never mention a diagnosis, test, medication or condition, and keep it about scheduling.

## 4. Email

1. **Settings → Email Services → Dedicated Domain:** add `mail.sebastianinfectiousdiseases.com` and enter the DNS records GHL gives you at the domain host.
2. Sender: `Sebastian ID Care <care@mail.sebastianinfectiousdiseases.com>`, with reply-to set to the practice inbox ⚠ (ask which inbox).
3. ⚠ Recommend to Dr. Thomas that the practice moves off `sebastianidcare@gmail.com` for patient communication. A free Gmail account isn't covered by a BAA. Google Workspace (which offers a BAA) on the practice domain is the clean fix. The new website no longer shows the Gmail address.

## 5. Contacts, fields, tags and pipeline

### 5.1 Custom fields (Settings → Custom Fields, folder "ID Care Request")
| Field name | Type | Webhook key |
|---|---|---|
| Reason for Visit | Dropdown | `reason` |
| Visit Type | Dropdown (In person / Telehealth / No preference) | `visit_type` |
| Insurance Plan | Single line | `insurance` |
| Referring Physician | Single line | `referring_physician` |
| Website Message | Multi line | `message` |
| SMS Consent | Dropdown (Yes / No) | `sms_consent` |
| SMS Consent Text | Multi line | `sms_consent_text` |
| SMS Consent Timestamp | Single line | `consent_timestamp` |
| Lead Page URL | Single line | `page_url` |
| UTM Source / Medium / Campaign | Single line ×3 | `utm_source`, `utm_medium`, `utm_campaign` |
| Appointment Date (from Tebra) | Date | staff enter it by hand |

Reason dropdown options: New patient consultation, Follow-up visit, Hospital discharge follow-up, IV infusion therapy, Telehealth visit, Integrative wellness program, Self-pay rates, Insurance or billing question, Other.

### 5.2 Tags
`source-website`, `source-missed-call`, `source-facebook`, `source-instagram`, `sms-opt-in`, `new-patient`, `existing-patient`, `scheduled`, `seen`, `review-requested`, `review-left`, `do-not-contact`

### 5.3 Pipeline: "Patient Requests"
1. **New Request**
2. **Contacted**
3. **Scheduled in Tebra**
4. **Seen / Active Patient**
5. **Not Scheduled** (lost)

---

## 6. Automations (Automation → Workflows, folder "ID Care")

### WF1: Website Appointment Request ★ build first
- **Trigger:** Inbound Webhook. Copy the URL, paste it into `js/config.js → webhookUrl`, push the site, then submit one test from the live form and click **Fetch Sample Requests** so GHL sees the fields.
- **Actions:**
  1. **Create/Update Contact**: first name, last name, phone, email from the webhook.
  2. **Update Contact Field** for each custom field in 5.1.
  3. **Add Tags:** `source-website`.
  4. **If/Else** `sms_consent` = Yes → add `sms-opt-in`. Else → **DND: SMS on**.
  5. **Create/Update Opportunity** → Patient Requests / New Request, named `{{contact.name}} – {{reason}}`.
  6. **Assign to user:** front desk.
  7. **Internal Notification** (email + in-app): *"New website request: {{contact.name}}, {{contact.phone}}. Open in GHL."* Leave the reason and message **out** of the email. Staff read the details inside GHL.
  8. **Create Task:** "Call back {{contact.name}}", due in 1 business hour.
  9. **If** `sms-opt-in` → **Send SMS:** `Sebastian ID Care: Hi {{contact.first_name}}, we received your request. Our team will call you during office hours (Mon-Fri 8:30am-4:30pm). To book now: [Tebra link]. Reply STOP to opt out.`
  10. **Send Email** (if email exists) with the same message, branded.

### WF2: Call-back reminder (speed to lead)
- **Trigger:** Opportunity created in **New Request**.
- Wait 2 business hours → **if still in New Request** → notify front desk again.
- Wait 1 business day → if still New → notify Dr. Thomas or the office manager ⚠.
- Wait 1 more day → if still New and `sms-opt-in` → SMS: `Sebastian ID Care: We tried to reach you about your appointment request. Please call (772) 388-9155 or book online: [link]. Reply STOP to opt out.`
- Stop the workflow when the stage changes (Workflow settings → "Stop on response" plus a goal: stage ≠ New Request).

### WF3: Missed-call text-back
- **Trigger:** Call Status = Missed / No answer (inbound, on the GHL number).
- Add `source-missed-call` → if during office hours: SMS `Sebastian ID Care: Sorry we missed your call. How can we help? You can also book online: [link]. Reply STOP to opt out.`
- After hours: `Sebastian ID Care: Our office is closed (Mon-Fri 8:30am-4:30pm). We'll call you back next business day, or book online: [link]. In an emergency call 911. Reply STOP to opt out.`
- Create a task to call back.

### WF4: Moved to Scheduled → new-patient packet
- **Trigger:** Opportunity stage → **Scheduled in Tebra**.
- Add tag `scheduled`. If `new-patient` → send the **New Patient Registration** link (a GHL HIPAA form, see section 7) by email, and by SMS if opted in.
- If the form isn't submitted within 2 days and Appointment Date is more than a day away → one reminder.

### WF5: Visit completed → review request
- **Trigger:** Opportunity stage → **Seen / Active Patient** (staff move it, or tag `seen`).
- Wait 2 hours (only 9am–6pm) → if not `review-requested`: SMS (if opted in) and email: `Sebastian ID Care: Thank you for visiting us. Would you share your experience? [Google review link] Reply STOP to opt out.`
- Add `review-requested`. One reminder after 3 days, then stop.
- ⚠ Don't use Reviews AI auto-replies. Reply to reviews by hand, and never confirm someone is a patient or mention care.

### WF6: Not scheduled → gentle reactivation
- **Trigger:** Stage → **Not Scheduled**. Wait 30 days → one message if opted in → end.

### WF7: Opt-outs and hygiene
- **Trigger:** Contact DND changed / inbound "STOP" → remove `sms-opt-in`, add `do-not-contact` to SMS, end every active ID Care workflow for that contact.

### WF8: Social DMs
- Connect **Facebook page + Instagram** (Settings → Integrations). The **Contact Created** trigger with source FB/IG adds `source-facebook` / `source-instagram` and notifies the front desk. Conversation AI (section 8) can answer first.

**Before turning any workflow on:** test with your own phone and email. Check that the texts start with "Sebastian ID Care:" and include STOP, and that no clinical details appear in notifications.

---

## 7. Forms

1. **New Patient Registration** (Sites → Forms, HIPAA sub-account): rebuild the paper packet as a secure form ⚠ (ask Dr. Thomas for the current packet PDF). Use sections for demographics, insurance (with card photo upload), emergency contact, pharmacy, medical history and signatures.
2. Copy the form's share link into `js/config.js → packetUrl`. The "Get the packet" button on the site will open it.
3. Until it's ready, the button scrolls to the request form, and staff send the packet the usual way.
4. Keep the website appointment form on the custom webhook. It's already built into the site, faster, and matches the design. No GHL chat widget is needed.

## 8. AI agents (build after WF1–WF7 are stable)

**Conversation AI** (SMS, Facebook, Instagram) and, optionally, **Voice AI** for after-hours calls.

**Allowed:** office hours, address and directions, insurance list, telehealth availability, self-pay ("please call for rates"), how to book (Tebra link), new-patient packet, taking a call-back request (name, phone, reason category).

**Never:** medical advice, interpreting symptoms or results, medication questions, confirming who is a patient. For anything clinical: *"I'm not able to advise on medical questions, but our clinical team can help. Please call (772) 388-9155."* For emergencies: *"Please call 911 or go to the nearest emergency room."*

**Draft prompt (Conversation AI):**
> You are the virtual front-desk assistant for Sebastian ID Care, an infectious disease medical practice led by Dr. Aisha Q. Thomas, MD, at 7955 Bay St, Suite 2, Sebastian, FL 32958. Office hours are Monday to Friday, 8:30am to 4:30pm; closed weekends. Phone (772) 388-9155, fax (772) 388-9154. Your job is to help people book (online: [Tebra link]), answer questions about hours, location, telehealth, insurance and the new-patient packet, and collect call-back requests (first name, last name, phone, reason category). Be warm, brief and professional. Never give medical advice, never discuss symptoms, test results, medications or diagnoses, and never confirm whether someone is a patient. If someone describes an emergency, tell them to call 911. If you're unsure, offer a call-back from the team. Accepted insurance: Medicare/Tricare, Medicaid, Blue Cross Blue Shield, Aetna, Cigna, AvMed, Beech Street, Care Plus, Clear Health Alliance, Community Care Plan, Coventry Health, Evolutions, Freedom/Optimum, Health First Health Plans, Multi-Plan/PHCS, Sunshine Health, WellMed. Self-pay is available; ask them to call for rates.

**Knowledge base:** add the website URL plus an FAQ document (the site's FAQ, the insurance list, hours, parking/suite directions ⚠).

## 9. Reputation and listings
- **Reputation → Settings:** connect the **Google Business Profile** for Sebastian ID Care, and use the Google review link in WF5.
- Tebra reviews (4.9 from 120) stay in Tebra. The website links to them.
- Make the address on the Google profile match the website exactly ("Suite 2").

## 10. Dashboard (Dashboard → + Add widget)
- New contacts by source (website / missed call / FB / IG)
- Patient Requests pipeline: count per stage and conversion from New to Scheduled
- Tasks overdue (call-backs)
- Review requests sent vs. reviews received
- Missed calls this week

---

## 11. Launch the website (GitHub Pages, same as LIBRE)

1. Create the repo `Sebastian-ID-Care` on GitHub and upload the whole folder (keep its layout).
2. **Settings → Pages:** deploy from `main` / root.
3. Add a file `CNAME` containing `sebastianinfectiousdiseases.com` (or set the custom domain in Pages settings).
4. ⚠ Find out where the domain's DNS is managed. At the DNS host:
   - `A` records for `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` `www` → `<your-github-username>.github.io`
   - Remove the old GHL A/CNAME records for the root and `www`.
5. Pages → **Enforce HTTPS** once the certificate is issued.
6. In the **LIBRE sub-account → Settings → Domains**, remove `sebastianinfectiousdiseases.com` **after** the new site loads.

## 12. Clean up the LIBRE sub-account ⚠
1. **Before deleting anything:** in LIBRE → Sites, open the old ID Care website and download any images you want to keep (Media Library), including the Gallery and Self-Pay page content.
2. **Contacts:** in LIBRE, build a Smart List of ID Care contacts (filter by the ID Care form or source, or by tag). Export to CSV, import into the ID Care sub-account, and confirm the count.
3. ⚠ With Dr. Thomas's OK: delete those contacts from LIBRE, and delete the old ID Care website, forms and any ID Care workflows from LIBRE.
4. Check that LIBRE's workflows, Laura and review requests never touched ID Care contacts.

## 13. Editing the website later
- **Phone, booking link, webhook, packet link, socials:** only edit `js/config.js`.
- **Team photos:** the photos are LIBRE files (`sharon-weems`, `jessica-tabuga`, `mildred-medina`). ⚠ **Confirm each photo matches the right name.** The Mildred photo also shows LIBRE signage behind her. Replace the files in `assets/img/team/` with ID Care headshots (square, 600×600, `.webp`), keeping the same file names.
- **Dr. Thomas photos:** `assets/img/dr-thomas.webp` (hero) and `dr-thomas-portrait.webp` (team).
- **Reviews:** edit the six review cards in `index.html` (section `#reviews`). They're real patient reviews from the old site and Tebra.
- **News & videos:** section `#media`.
- **Locations:** section `#locations` in `index.html` (6 cards). Each card has `data-q` (the address for the map) and a Directions link.

## 14. Test plan (sign off before announcing)
- [ ] Site loads on iPhone, Android, iPad (both orientations), a laptop and a large desktop
- [ ] Every "Book" button opens Tebra; every phone link dials
- [ ] The form shows errors for empty or invalid fields; a test submission arrives in GHL with every field filled
- [ ] SMS consent: checked → confirmation text arrives; unchecked → no text (DND on)
- [ ] Internal notification has no clinical details
- [ ] Missed call → text-back arrives (both in-hours and after-hours versions)
- [ ] STOP → opt-out reply, and no more texts
- [ ] Privacy and SMS Terms pages are reachable from the form and the footer
- [ ] HTTPS padlock shows on the domain and on `www`
- [ ] Google Business Profile, Facebook and Instagram all link to the new site

## 15. Questions for Dr. Thomas
1. EIN and exact legal name for A2P (the IRS letter)
2. Who manages the domain's DNS?
3. Should the new GHL number be the main number on the site, or only for texting?
4. Which practice inbox should receive replies (to replace Gmail)?
5. Can you send the current New Patient Registration Packet so it can become a secure online form?
6. Who on the team gets call-back tasks and notifications?
7. Self-pay rates: list them on the site, or keep "call for rates"?
8. The site now lists all 6 Tebra locations. Are they all current, and which ones take outpatient visits (versus hospital or partner sites)?
9. Call recording: yes or no? (Florida needs every party's consent.)
10. Are the team photos right, and can we get ID Care headshots?
