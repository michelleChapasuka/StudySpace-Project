# StudySpace

StudySpace is a personal study workspace for mathematics, physics, chemistry and biology. It includes a 24-week refresher programme and customisable school programmes with their own curriculum topics and study records.

## What you can do

- Plan study sessions, run a timer, keep a journal and track progress.
- Take diagnostic assessments and subject milestones. The refresher programme has a 50-question exam at week 4 and 20-question exams at later four-week milestones. Written theory answers use model answers and marking points for self-marking; built-in exams do not issue certificates.
- Find topic resource routes and save exact lesson links. Suggested provider routes and wording should be checked on the provider's site.
- Practise six guided beginner Spanish lessons with browser speech playback and, where supported, microphone transcription. The practice dialogue uses prepared prompts rather than an AI conversation service.
- Upload PDF textbooks and get reading suggestions for the selected week or school study block.
- Optionally connect an OpenRouter key for free-model AI Study Help. The key is kept only in the current tab's memory.
- Export and restore study records as JSON. Optional Supabase setup adds accounts and record sync.

## Run locally

Use Node.js 22.18 or newer (Node.js 24 LTS is recommended):

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. `npm run dev` checks for missing or outdated dependencies before starting. If a running page shows a missing-package error after an update, stop the development server, run `npm ci`, then start it again.

```sh
npm test
npm run build
```

The build command type-checks the app and writes the production site to `dist/`.

## PDF textbook library

In **Resources → My PDF textbooks**, choose **Add textbook** and assign each PDF to a subject. You can save multiple books per subject, with a limit of **500 MB per PDF**. **Your textbooks** groups Mathematics, Physics, Chemistry and Biology books into expandable lists. Long book lists, subject reading suggestions, topics and additional matches can also be expanded or closed.

StudySpace reads PDF bookmarks and searchable text on your device. For a selected week or study block, it compares relevant sections across your books with the current and later curriculum topics. Clear matches appear first; uncertain or mixed-level sections stay collapsed, and chapters about other topics are omitted. Each suggestion is labelled **Introductory**, **Developing**, **Advanced** or **Unclear** relative to that stage. A basic chapter in a college textbook can therefore appear as a current reading. Open a suggestion at its PDF page to check the examples before studying.

These labels are local estimates based on section headings and extracted text, not AI analysis. Image-only scans may have too little readable text for suggestions. PDFs stay in the browser where you uploaded them; they are not included in account sync or JSON backups. Large collections depend on that browser's available storage.

## Optional AI Study Help

Open **Settings → OpenRouter AI**, paste a key, and choose **Connect and find models**. The **AI Study Help** page then offers free text chat models for the selected subject. StudySpace checks the live catalog for text input and output, the chat endpoint, enough context, zero prompt/completion/request pricing, and evidence of subject or general reasoning fit. It never uses OpenRouter's random free router or a paid fallback. Each question checks the chosen model's current price again and sets a zero-price provider cap.

The key is held in memory for this tab only; reload, sign out or disconnect to clear it. It is not saved to StudySpace records, browser storage, account sync or backups. Requests go directly from this browser to OpenRouter. Use a key with a spend limit in OpenRouter. Only the subject, selected topic, question and any excerpt you paste are sent; uploaded PDFs are not sent automatically. Catalog descriptions are suitability clues, not proof of answer accuracy, so check calculations and factual claims. Free models and rate limits can change, and the feature needs an internet connection and your own key.

## Accounts and updates

The app works locally without an account. For optional account sync, configure Supabase using `.env.example` and `supabase/schema.sql`; the steps are in [STUDYSPACE.md](STUDYSPACE.md).

For a local Git checkout, pull the latest `main` branch and restart `npm run dev` to see updates. On Windows, the supplied `Start-StudySpace.cmd` launcher can check GitHub for updates while it runs. See [STUDYSPACE.md](STUDYSPACE.md) for launcher setup, programme details, assessment rules and storage behavior.
