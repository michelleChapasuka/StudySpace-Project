# StudySpace

StudySpace is a personal study workspace for a 24-week mathematics, physics, chemistry and biology programme. It starts with the curriculum and suggested allocation. Your study history starts empty.

## Spanish lessons

Open **Spanish Lessons** under **Learning Tools** for six short beginner lessons. Each lesson introduces useful phrases. Choose an open AI conversation or the three-turn guided dialogue. Use **Hear** to play Spanish audio, **Repeat** or **Speak** for microphone transcription, or type an answer. After three replies in an AI conversation, you can mark the lesson practised. Completed lessons are saved with your other programme records and included in JSON backups and account sync when configured.

The guided practice partner follows prepared prompts and accepts a few expected response patterns. The AI practice partner generates replies based on what you say and needs your OpenRouter key and a suitable free model. Neither mode assesses pronunciation accuracy. Speech playback uses the browser's Spanish voice; microphone transcription depends on browser support and may use the browser vendor's online speech service. If either feature is unavailable, the lesson text and typed conversation remain usable. Guided practice needs no AI key.

## Run locally

Using Node.js 22 or newer:

```sh
npm ci
npm run dev
```

`npm run build` type-checks the application and writes a production build to `dist/`.

Without Supabase configuration, records are stored in this browser on this site. The timer also uses this browser's storage so it can recover timestamps after a reload. Analytics lets you export or restore a JSON backup, download a CSV report, or print a report as PDF. Restore merges records by ID and replaces matching records after confirmation.

## PDF textbook library

Open **Resources → My PDF textbooks → Add textbook**, choose a downloaded PDF and its subject, and save it. Add as many books as you need for a subject. **Your textbooks** groups books by subject; expand a subject to see its first five books, then expand the remaining list if needed. The PDF is read in the browser. StudySpace uses its chapter bookmarks when available, or searchable page text otherwise, to suggest reading for the selected programme week or school study block. Use the week selector to look ahead. Reading suggestions are grouped by subject, with collapsible topics and longer match lists. The same suggestions appear in each curriculum topic’s resource guide; **Open at this page** opens your PDF at the suggested PDF page number.

Suggestions compare sections across all saved books for that subject. Clear matches appear first; possible matches and sections that mix in later material stay collapsed. Sections that only share broad words or focus on a different topic are omitted. Each suggested section receives a benchmark relative to the selected week or school level: **Introductory** has a clear topic match, **Developing** needs a page check, **Advanced** mixes in later concepts, and **Unclear** lacks enough readable text. A college textbook can still offer an introductory section. StudySpace uses the section heading, up to two opening pages of extracted text, the current and later curriculum topics, and the programme phase or school grade. This is a local keyword and curriculum-sequence estimate, so check the actual chapter and examples before studying it.

For the 22 supplied OpenStax PDFs, the unedited refresher topics in weeks 1–22 use a checked list of exact section bookmark titles. The list was built from these PDF editions and favors the simpler books first. Combined topics may need several sections; a suggestion says which part it covers. It excludes unrelated chapters that happen to share a word, such as partial fractions for the first week’s basic fractions. If a topic is edited, a different PDF is added, or a school programme is selected, StudySpace uses the general matcher above. Weeks 23–24 are assessment and preparation weeks, so they have no fixed OpenStax section list. The PDFs still need to be added in **My PDF textbooks** in the browser; StudySpace cannot read files directly from the computer’s Downloads folder.

PDFs up to 500 MB are stored in this browser’s file storage, separately from saved URL resources. Large PDFs can take longer to index and are subject to the browser’s available storage. They stay on this device and are not part of account sync or JSON backups; re-upload the PDF on another device or after clearing browser data. Image-only scans have no searchable text unless the PDF has useful chapter bookmarks. No AI service or API key is needed for these keyword-based suggestions.

## Settings and resetting study data

Open **Settings** from the bottom of the sidebar to edit weekly study hours, reminder types, and the default timer mode and focus/break lengths. You can also choose a light or dark theme on this device. Timer defaults apply to new timer setup; they do not alter a running session.

**OpenRouter AI** in Settings accepts one OpenRouter API key for the selected browser profile and StudySpace account or local workspace. With **Remember on this browser** checked, connecting saves an encrypted copy in IndexedDB, and a refresh reconnects automatically. Uncheck it for tab-only use. Connecting reads the models available to that key. **AI Study Help** shows ranked free text chat models for maths, physics, chemistry, biology, Spanish or a school subject. A model must accept and return text, serve chat completions, support response length limits, have at least an 8,192-token context, and show zero prompt, completion and request pricing. A paid price override also excludes it. Subject words in the model catalog rank above general reasoning or instruction models. Since the catalog may not describe a specialist for every subject, a general model is labelled as such; the ranking is not an accuracy guarantee. There is no random-model fallback. Before each answer, StudySpace checks the selected model again and caps provider prices at zero.

The remembered key is encrypted with a non-extractable Web Crypto key in this browser profile's IndexedDB. It is never put into source code, StudySpace records, `localStorage`, account sync or JSON backups. The same browser profile can use the saved key, including someone else who has access to that profile; Local workspace has no separate account sign-in. Choose **Remove saved key** to delete it. Signing out clears the key from tab memory but keeps the account-scoped saved copy on this device. The browser sends the key directly to OpenRouter over HTTPS when reconnecting and asking questions. Set a low spend cap on the key in OpenRouter.

**Ask StudySpace AI** opens from every page. Its optional workspace summary includes the current programme's topic progress, plans, sessions, journal, assessments and mistakes, revision, resources, goals, tasks, certificates, Spanish progress, preferences and uploaded book titles. The exact summary is visible before sending. API keys, uploaded PDF contents and attachments are excluded; a pasted textbook excerpt is sent only when the learner chooses to paste it. The summary is bounded and may omit older records, so the model must not claim it saw an omitted detail. **AI Study Help** can send the same summary. In milestone exams, the AI can suggest marks for visible written answers against their rubrics after submission. The learner reviews the suggestions and saves the result; multiple-choice questions are scored by the app. Spanish Lessons offers an open AI conversation for the selected lesson and keeps the guided practice mode. AI answers, marks and language corrections may be wrong. The feature needs internet access, an available free model and an OpenRouter key; rate limits may interrupt requests.

**Reset study data** offers two choices. **Progress and study time** affects the current programme only: topic completion returns to Not started; study sessions, completed plans, review records, completed non-diagnostic assessments and their mistakes are removed; an active timer and exam drafts are cleared. Upcoming plans and assessments, journal notes, goals, tasks, saved resources, credentials, school profiles, preferences, Spanish lessons, and uploaded textbook PDFs remain. Diagnostic results and school checkpoint attempts stay unless you select the diagnostic option. School checkpoint access therefore remains unlocked when its attempts are kept. You can separately include diagnostics/checkpoints, Spanish lesson progress, textbook PDFs and record attachments, or plans/notes/goals/tasks. Credentials stay, but their link to a removed assessment is cleared.

**Everything in this account** removes learning records across all programmes, including diagnostics, lessons, school profiles, preferences, notes, credentials and attachments, plus saved textbook PDFs and the saved OpenRouter key for that account in this browser. It does not delete your sign-in account. Both choices require a typed confirmation. **Export records backup** saves a JSON copy of learning records before a reset; textbook PDFs and the OpenRouter key are not in that backup, so keep their originals. Signed-in accounts must finish syncing before a reset, so records on other devices are included. A reset cannot be undone after it syncs.

## Enable personal accounts and device sync

1. Create or select a Supabase project and run `supabase/schema.sql` in its SQL editor.
2. Enable email and password authentication. Add the deployment URL to the project's Auth URL configuration and configure email delivery before inviting users.
3. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` using the project URL and public anon or publishable key.
4. Restart the development server or rebuild and redeploy. Sign in with the same account on each device.

The cloud schema stores each record under its owning account and category, with JSON payloads and row-level security. The browser keeps an account-scoped cache and retries pending changes when connectivity returns. Keep a JSON backup before clearing site data or moving from a local workspace to an account. To move local records, export a backup in local mode and restore it after signing into the configured app.

Reminders appear inside StudySpace. Active timers stay on the device that started them. Saved study sessions sync when account storage is configured.

## Milestone assessments and certificates

In the refresher programme, open **Certificates → Milestone pathways** and choose a subject and a week 4, 8, 12, 16, 20 or 24 milestone. Each selection shows that block’s four topics and its own exam. The week-four exam has 50 questions per subject; later four-week exams have 20. The exam unlocks once all four topics for that subject are marked **Completed** and each has a completed study session. Answers are saved in this browser while the exam is open. Multiple-choice questions are scored automatically; written theory questions carry two or three marks and are self-marked against model answers and marking points. Results, time and missed questions are saved in Assessment history for revision. The built-in exam does not issue a certificate.

On the first launch after this update, StudySpace removes saved assessments other than diagnostics, their linked mistake entries, and earlier milestone drafts. Diagnostic results and their mistakes remain. Saved credentials remain, but links to removed assessment results are cleared. This reset runs once per account after account sync completes; later assessment attempts are kept. School checkpoint attempts are included in the reset, so those checkpoints must be taken again to unlock their blocks.

The same milestone offers DBE Mathematics, Physical Sciences or Life Sciences past papers. Choose questions that match the material already covered, then use **Record past-paper result** to save your score. A full senior-school paper may cover material from later weeks. Certificate suggestions are separate full provider courses; their award, fees and current availability must be confirmed with the provider before enrolling. Spanish lessons have no milestone assessments.

Open **Assessments → Explore pathways** or **Certificates**. Choose a subject and a milestone at weeks 4, 8, 12, 16, 20 or 24. Each pathway links topic practice, a timed milestone assessment and portfolio evidence. Suggested course timing helps planning. You can choose the date of each planned exam. Complete the provider’s full syllabus and check its award requirements before taking the external exam.

The course list uses the student’s suggested Saylor University and OpenLearn routes. DBE past papers support timed Mathematics, Physical Sciences and Life Sciences practice. Provider sites were blocked by the Cloud network policy during development, so link access, certificate availability, fees, passing scores and badge requirements remain unverified. Saylor maths and physics links lead to their catalogues. Search for the course code shown in StudySpace. Exams and badge activities are completed on the provider’s website.

Use **Plan certificate exam** to schedule an external exam, then **Record exam result** to update that planned record with your score. Repeated attempts stay in assessment history. Under **My certificates**, save the award’s exact title, issuer, completion date and credential link or PDF. You can add other providers using **Add credential**. Portfolio exports include the recorded details, and the full JSON backup includes PDF attachments.

Existing browser records and older JSON backups continue to work. If you already enabled Supabase, rerun `supabase/schema.sql` to permit the new `credentials` category under the same ownership and row-level security rules. This update preserves existing rows.

## Automatic updates in the same Windows folder

Install [Git for Windows](https://git-scm.com/downloads/win) once using its default options. For the first connection, save the supplied `Connect-StudySpace.cmd` in your existing StudySpace folder beside `package.json`, then double-click it. This connector uses the same contents as the repository’s `Start-StudySpace.cmd` under a separate name so Git can install its managed launcher on the first update. After connection, double-click `Start-StudySpace.cmd` whenever you want to open the app and receive updates. The Node.js installation used for StudySpace is also used by the launcher.

The launcher connects that folder to `michelleChapasuka/StudySpace-Project` on GitHub and checks `main` every 60 seconds while its window is open. It checks immediately when you start it again. Updates are applied to that same folder and the app restarts at `http://localhost:5173/`. Dependency changes trigger `npm ci` automatically. Open that address in your usual browser to use your saved study records.

If you run `npm run dev` yourself, stop the old Vite terminal after pulling an update and start it again. The startup script installs newly required packages before Vite starts. If a running Vite page reports a missing package such as `pdfjs-dist`, run `npm ci` in the StudySpace folder and restart the terminal.

For a ZIP-based copy, the launcher first downloads its connection script from this repository over HTTPS. It clones a temporary checkout, backs up existing source files it replaces into a sibling folder named `…-before-link-…`, then connects the app folder in place. Local configuration and files outside the repository’s tracked paths are retained. If the connection fails during file copying, it restores the replaced files from that backup.

For an existing Git checkout, it reuses its origin. It can move a clean checkout onto `main` when its history is included in GitHub’s `main`. Updates pause when there are local code edits, local commits requiring review, a conflicting untracked file, or an origin pointing to another repository. Network and installation failures are shown in the launcher window and retried. Local work can be reviewed in your editor before resuming updates.

Stop an older StudySpace terminal with Ctrl+C before starting the launcher so port 5173 is available. Keep the launcher window open while you want updates. A running update can refresh the app, so save unfinished form entries before an update. Closing the launcher ends its checks. The next launch checks for changes made while it was closed.

`npm run desktop` starts the same updater from a connected checkout. `npm test` checks folder connection, backup, fast-forward updates and protection of local work using temporary Git repositories.

## Refresher and school learner programmes

Use **Change programme** to open the refresher programme or create a school programme. The refresher retains its 24-week mathematics and science sequence, study allocation, diagnostics and certificate pathways. Existing records belong to the refresher programme automatically.

For school learners, choose the country, curriculum, grade/year/stage, state or region, exam board and subjects. South Africa offers Grades 8–12, with Natural Sciences in Grades 8–9 and Physical Sciences and Life Sciences in Grades 10–12. School-system selectors also cover the UK nations, United States, India, Canada, Australia, Kenya and Nigeria. Cambridge International and custom school syllabuses can be selected for any country. Custom programmes accept the school’s own grade or stage name.

Curriculum authorities, the selected school’s syllabus, exam boards and relevant local practice resources are prioritised in **Resources**, **Curriculum** and **Assessments**. Khan Academy provides supporting topic practice. State/province-specific programmes need the local syllabus link and course sequence supplied by the learner or school. Country selection identifies relevant authorities; exact content depends on the selected curriculum, grade, subjects and examination year.

Editable maths and science starter outlines are supplied for CAPS, England, US school study, CBSE/NCERT and Cambridge pathways. Check these outlines against the current school syllabus before relying on their coverage or sequence. Add further subjects and paste the school’s topic list using `Subject | Study block number | Topic`. The source websites were blocked by the Cloud network policy during development, so current syllabus editions, link access and complete official alignment remain unverified.

Each school programme has its own topics, study plans, timer, journal, assessments, revision records, resources and progress. Switching programme pauses a running timer. Advancing to another grade is supported by creating another programme while retaining the previous programme’s history. The initial school independent-study target is 5–8 hours per week and can be customised during setup and in preferences. All programme dates currently use Africa/Johannesburg.

### Diagnostic checkpoints

School subjects use a checkpoint before each study block. Three correct answers out of three unlock that subject’s block, and earlier checkpoints must be passed before attempting later ones. Failed attempts are saved with feedback and can be repeated. Question responses and the question version determine the unlock. A manually entered percentage cannot grant access.

Built-in foundation questions are selected from maths and science learning areas in the preceding block, with the first block used for entry readiness. For other subjects or a different syllabus focus, choose **Use syllabus-specific questions** and enter three questions, answer options, correct answers and explanations. Changing the checkpoint questions requires a fresh passing attempt. Lesson completion is recorded using the topic status controls after study.

School profiles, question definitions and programme-tagged records use the existing private account storage. Full JSON backups include every programme and checkpoint attempt. Restoring records retains the currently selected view. Unit tests for the checkpoint model use Node’s TypeScript support, available in Node.js 22.18 and newer. Node.js 24 LTS is recommended for running the development checks.

### Topic resource guides

Click a topic in **Curriculum**, or choose **Resources and provider topic names**, to open its resource guide. School topic guides become available when the corresponding checkpoint is passed. The guide shows the learning objective, saved resource matches, the school’s priority curriculum sources, and suggested routes and search terms for Khan Academy, Siyavula, PhET, OpenStax and Amoeba Sisters where relevant.

Suggested routes and search vocabulary have not been verified against current provider pages. They are labelled accordingly and link to the provider’s homepage. A saved exact match can hold the provider name, lesson/unit name, course and unit path, and the actual lesson URL. Select **Checked by me** after confirming the wording on the provider’s website. The app records the check date. Editing the provider, lesson name, path, URL or subject resets that check for review.

Site-access additions for the learning providers were saved in the Cloud environment draft so their current lesson names can be checked directly after the owner reviews and saves the environment settings and publishes the environment. Draft persistence does not establish that the running machine can access those sites.
