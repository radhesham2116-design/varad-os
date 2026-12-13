VARAD.OS 3.0 — PERSONAL COMMAND CENTER

DESIGN DECISIONS APPLIED
- CA Space: preserved from the previous CA tracker build; same four subjects, syllabus checklist, progress tracking and study-session log.
- Story Studio: cinematic dark production-room styling, project/logline creation, creative entry capture for scenes, dialogue, characters, visuals, research, BGM/sound and storyboard notes.
- Materials & Notes: minimal library layout with title/content search and space filters.
- Schedule & Tasks: Kanban board with To Do / Doing / Done columns. Move tasks using each task's status selector. Existing tasks are migrated into the board automatically.
- AI Space: connected to a secure Supabase Edge Function. Real AI responses require the setup below; the API key is never placed in browser code.
- Local data, JSON export/import, Supabase login and manual cloud backup/restore are retained.

IMPORTANT: AI AND CLOUD ARE NOT LIVE UNTIL YOU CONFIGURE YOUR OWN SERVICES
This ZIP contains the frontend and backend function source. It cannot be live-connected or tested against your personal Supabase/OpenAI accounts without their project credentials and deployment. Do not paste API keys into chat or into index.html.

SETUP — STATIC APP
1. Extract this ZIP.
2. Upload index.html, manifest.json and sw.js to the root of your GitHub Pages repository.
3. Commit the changes and wait for GitHub Pages to publish.
4. Open the site in Chrome and refresh. If an older version remains cached, close the installed app and reopen after the service worker refreshes.

SETUP — SUPABASE CLOUD STORAGE
1. Create a Supabase project (a parent/guardian may need to help with account or payment setup).
2. Run supabase-schema.sql in the Supabase SQL Editor.
3. In the app Settings, enter the Supabase Project URL and public anon/publishable key, then Save & connect.
4. Create an account or sign in. Cloud backup/restore is manual in this build.

SETUP — REAL AI CHAT
1. Install/use the Supabase CLI and initialise/link this app folder to your Supabase project.
2. Deploy the included function folder: supabase/functions/varad-ai/index.ts as function name varad-ai.
3. Add OPENAI_API_KEY as a Supabase Edge Function secret. Optionally add OPENAI_MODEL; default is gpt-6-luna.
4. Never put OPENAI_API_KEY in index.html, GitHub Pages, a public repository, or the app's Supabase public key field.
5. Sign in to VARAD.OS. Choose General, CA or Story context in AI Space and send a message.
6. OpenAI API usage is billed separately from a ChatGPT subscription. Check current API pricing and set usage limits before enabling it. Since the user is under 18, an adult/guardian should handle account and billing setup.

CLI example (run in the project folder after linking the Supabase project):
  supabase secrets set OPENAI_API_KEY=your_key_here
  supabase functions deploy varad-ai

SECURITY / DATA NOTES
- Browser app uses only the Supabase public anon/publishable key. RLS restricts cloud records to the signed-in account.
- The OpenAI secret is read only by the server-side Edge Function.
- Cloud sync is manual and replaces the cloud snapshot; export a JSON backup before restoring.
- Local data is stored in this browser. Clearing browser site data can remove local-only changes.
- Existing CA data is migrated from the earlier VARAD.OS localStorage key when available on the same browser/device. A fresh browser/device will not automatically have that local data; use Export/Import or Cloud backup/restore.

FILES
- index.html: app interface and local functionality
- manifest.json / sw.js: installable PWA metadata and cache
- supabase-schema.sql: cloud table and row-level security policies
- supabase/functions/varad-ai/index.ts: authenticated AI backend function
