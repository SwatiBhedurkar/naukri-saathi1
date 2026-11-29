# Naukri Saathi — Voice-first job discovery prototype

**Tagline:** Your voice, your career.  
**Theme:** Livelihoods and Small Business  
**Build for Bharat — Round 2 prototype**

## What it does
Naukri Saathi helps job seekers discover entry-level opportunities by speaking a job request in English, Hindi or Marathi. The prototype recognizes speech in supported browsers, matches the request against a local sample dataset, reads job details aloud and lets users save listings.

## Core user journey
1. Choose English, Hindi or Marathi.
2. Tap **Start voice search** and speak qualification, role and location.
3. Review the recognized text and matching sample listings.
4. Tap **Explain** to hear a job summary.
5. Save a listing; saved jobs persist in browser LocalStorage.

## Tech stack
HTML5, CSS3, Bootstrap 5, Vanilla JavaScript, Web Speech API, Speech Synthesis API, JSON and LocalStorage.

## Run locally (Windows)
1. Extract the project ZIP.
2. Install Python 3 if it is not already installed.
3. Double-click `start.bat`.
4. Open `http://localhost:8000` in Chrome or Edge.
5. Allow microphone access when prompted.

You can also run `python -m http.server 8000` in this folder and visit `http://localhost:8000`.

**Do not open `index.html` by double-clicking it:** the browser may block loading `jobs.json` from a `file://` URL.

## Browser and language notes
- Speech recognition uses the browser's Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`).
- Support varies by browser, operating system, network and selected language. Latest Chrome or Edge is recommended, but language recognition must be tested on the actual demo device.
- If speech recognition is unavailable, users can type the request into the same search field.
- Speech recognition may send audio to the browser vendor's recognition service. Do not speak sensitive personal information.
- External Bootstrap and Google Fonts resources require internet access. The job matching and saved-job functions run locally after the page assets load.

## Data integrity and limitations
- `jobs.json` contains **illustrative sample listings**, not real vacancies.
- Company names, compensation and job descriptions are fictional demo data. Do not present them as verified employers or live openings.
- Matching is a transparent keyword/heuristic score, not an AI model and not a guarantee of eligibility.
- The eligibility explanation is an indicative comparison only. Employers make final eligibility decisions.
- Saving jobs uses LocalStorage on the current browser/device; it is not a cloud account.
- The prototype does not submit applications or connect to job portals.
- It does not verify employer legitimacy. Its safety reminder advises users to be cautious about recruitment fees and guaranteed-selection claims.

## Files
- `index.html` — app layout
- `style.css` — responsive styling
- `script.js` — voice input, matching, speech output and saved jobs
- `jobs.json` — sample job data
- `pitch_deck.pdf` — 8-slide pitch deck
- `demo_script.md` — suggested 3-minute video script

## GitHub publication checklist
1. Create a **public** repository named `Naukri-Saathi-Voice-Job-Assistant`.
2. Upload all project files (including this README).
3. Verify the repository has no passwords, tokens or secret keys.
4. Test the app from a fresh clone using the run instructions.
5. Add screenshots after capturing the working app on your device.

## Responsible-use note
Naukri Saathi is an independent prototype and is not affiliated with any government department, employer or job portal. Always verify vacancies on an employer's official careers page before sharing personal documents or applying.
