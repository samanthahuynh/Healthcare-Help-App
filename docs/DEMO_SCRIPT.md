# CareBridge demo script (about 6 minutes)

> Note (2026-12-08): the app no longer ships a fictional sample patient. New visitors start with the "Get started" steps (language, name, text size), so for a presentation, walk through those steps first and type the sample details yourself.

All data in this demo is fictional. Say so once at the start.

## Before you present (5 minutes, once)

1. Open the live site, https://carebrdge.netlify.app/, in Chrome (or `npm run dev` → http://localhost:5173).
2. **Notebook → Delete all data… → Yes, delete.** This gives a clean start with no demo profile.
3. Set **Accessibility → Text size → Larger** if the room is big.
4. Optional, for the clinic part: open `#/clinic`. The QR code already points at https://carebrdge.netlify.app/, even when you run the app locally. Download the flyer once to check.
5. Keep a second tab open on `#/clinic` so you can switch to it without typing.

If Wi-Fi fails, the patient journey still works: CareBridge shows its saved copy of the MedlinePlus carpal tunnel pages with a note that says so. Only other topics need a live connection.

## The story

"Maya (fictional) has numbness in her right hand at night and an orthopedic hand appointment in two weeks. Her clinic gave her a CareBridge QR code."

## Script

| # | Do this | Say this |
|---|---|---|
| 1 | **Understand** → type `carpal tunnel syndrome` | "Search runs against MedlinePlus, the National Library of Medicine's patient site. We don't write our own medical content." |
| 2 | **Read guide** on Carpal Tunnel Syndrome. Point at the **Source** line under the summary | "Every fact links back to its source and the date we retrieved it." |
| 3 | Switch **Simple → Detailed** (and **Visual** for the wrist diagram) | "Same source, different depth. Patients choose how much they want." |
| 4 | **Prepare for my appointment →** | "Reading turns into preparing." |
| 5 | Enter date, time, specialty **Bones and joints (orthopedics)**, reason "Numbness in my right hand at night (fictional)". Show the validation by clicking **Next** with the date empty first. Step 2: fill one concern and one symptom note | "Patients describe things in their own words. We ask them not to enter their full name." |
| 6 | Step 3: tap two **Carpal Tunnel Syndrome** suggestions, write one question, **edit** it, **star** it, move it **up** | "Starred questions go to the top, so the most important thing gets asked first." |
| 7 | **See my visit sheet → Save to Notebook** | |
| 8 | **Download PDF** and open the file | "A real PDF: one page, readable on a phone or printed for the visit." |
| 9 | Press **refresh**, then open **Notebook → Visit sheets** | "Everything is still here, and it never left this device." |
| 10 | **Next Steps → Carpal Tunnel Release → Open guide**. Step through 1–5, flip the **Before / After release** diagram, add two questions | "Procedure education, quoted word for word from MedlinePlus. Where sources are silent, like when stitches come out, we tell patients to ask their surgeon." |
| 11 | Switch **ES** on the topic page | "Spanish health content comes straight from MedlinePlus en español. We label our own translations as not yet reviewed." |
| 12 | Footer → **For clinics (demo)**. Show the QR code, **Download flyer (PDF)**, **Preview patient view** | "Free for patients, paid by participating practices. The practice gets a waiting-room code and an aggregate-only summary." |
| 13 | Point at **SAMPLE DATA · FICTIONAL** and **What a practice would never see** | "These numbers are sample data, not results. By design, a practice never sees what a patient types." |

Close with the mission: "Healthcare explained your way."

## If something goes wrong

- **Search shows "couldn't load":** the word you typed isn't in the saved offline copy. Type `carpal tunnel` exactly.
- **Download doesn't appear:** check the browser's download bar; Safari asks first.
- **Old data shows up:** Notebook → Delete all data, then refresh.

## What is real and what is simulated

| Feature | Status |
|---|---|
| MedlinePlus search and topic text | **Real** (live web service). Falls back to a saved copy of the carpal tunnel pages from 2 Dec 2026 when offline |
| Simple / Visual / Detailed views | **Real**. They reorganize MedlinePlus text; nothing is rewritten |
| My Visit, question builder, Notebook | **Real**, stored in the browser (localStorage) on that device only. No account sync |
| PDF visit sheet and clinic flyer | **Real** PDF files generated in the browser |
| Carpal tunnel release guide | **Real** content, quoted from 3 MedlinePlus pages (a test checks the quotes are verbatim). The wrist diagram is a CareBridge illustration, not to scale |
| Spanish | MedlinePlus en español content is **real**. CareBridge's own Spanish wording is **not yet reviewed** by a qualified medical translator (recorded in `src/content/review.js`) |
| Clinic QR code and patient welcome page | **Real** and working. The clinic is **fictional** |
| Visit loop: send questions to the clinic, clinic recap, teach-back | **Real** and working, with no server: the content travels inside a link or QR code the person chooses to share (after the `#`, so the web host never receives it). The sample patients on the clinic page are **fictional**. The teach-back is not graded; it only shows where the patient feels unsure |
| Clinic dashboard | **Simulated**. Fictional sample numbers; CareBridge collects no usage data |
| Google sign-in | Real (Supabase), but it only shows your name; data does not sync |
| AI "explain in simpler words" | Built but **off** unless an API key is set |
| Translation API, Supabase data sync, practice subscriptions/billing | **Not built** (plans in `docs/`) |
| HIPAA compliance, clinical validation, user testing | **Not done**. Don't claim them |

## Visit loop demo (about 90 seconds)

1. My Visit, step 4: **Send to my clinic**. Answer the interpreter question, check the preview, **Make the link for my clinic**, then **Show a QR code**.
2. Open the link (or scan it): the clinic sees the patient's top questions, reason and interpreter request before walking in.
3. **Write the recap** in plain words, in the patient's language, and make the patient link.
4. Open that link as the patient: **Keep it in my notes**, then **Start** the three "explain it back" questions.
5. Mark one answer "A little unsure", finish, and choose **Let my clinic know**. Opening that link shows the clinic which parts to follow up on.

Two portals: patients use the normal app; care teams use the **Care team portal** (`#/clinic`, or "For care teams" on the first page). Its menu is Home, Open a link, Write a recap and Waiting room (QR code, flyer, sample practice summary). Clinic home has fictional samples of each side (Rosa before, Sam after). The portal has no sign-in and stores nothing.
