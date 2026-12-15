# Research Compass · UXR framework

A practical UX research methodology guide and toolkit for UX designers working with a product team. Originally prototyped on GPT Sites; this repository contains the portable HTML, CSS and JavaScript source.

## Project documentation / Documentation projet

The [UXR - Framework Notion workspace](https://app.notion.com/p/40bda503184980b99270ef9032fc8df8) is the source of truth for project purpose, bilingual journeys/features, decisions, specifications and backlog. GitHub holds the prototype, build tools and technical checks. Historical planning originals, including uncommitted drafts, were migrated into Notion on 1 November 2026; old versions remain in Git history.

[Notion](https://app.notion.com/p/40bda503184980b99270ef9032fc8df8) fait référence pour le pilotage, les parcours/fonctionnalités bilingues, décisions, spécifications et backlog. GitHub conserve le prototype, ses outils et vérifications. Les originaux historiques ont été migrés dans Notion ; l’historique Git est conservé.

The prototype build is v0.3.8. The v0.3.4 audit remains available as a historical baseline.

See [technical validation](validation/README.md) for regression and baseline diagnostic checks.

## What it does

The current review rebuild gives Home, Readiness and Kickoff a minimal entry flow. Resource menu items remain titles; older guide/template routes are retained for existing links. Readiness and Kickoff use milestones and contextual activities, while later stages retain their earlier layouts.

### Research Planning MVP

The Planning stage now reuses project context and framing material to suggest Basic, Recommended and Best activity packs. Designers can add/remove activities, see why each is useful and review uncovered needs, access limitations and prerequisites. Pack additions preserve manual selections. Selecting work never marks it executed.

An editable plan draft includes activities, profiles/counts, measurement, recruitment and timing prompts, inherited framing and current limitations. Client review and explicit validation are separate from draft generation; material changes require review. The previous draft can be restored. Detailed activity protocols and automated reporting are outside this MVP.

Project context and Planning share the project area, tasks, available material, decision and research questions. Multiple tasks can inform a pack. The main task guides stages that use a single objective. Without a task the catalogue stays neutral. Coverage guidance comes first in Planning and newly generated drafts. Advisory gaps, limitations and recommendations stay visible. Guidance for fixed decisions, agreed solutions and limited scope links to the relevant field.

Each group records full population and availability. Unknown, unanswered and zero availability remain distinct. Compass suggests 10 qualitative participants per group or 12 for high-stakes decisions, capped by population. For a single percentage it gives an illustrative 95% confidence, ±10 percentage point example assuming simple random sampling. These planning defaults require Guild review. Available numbers cap automatic workload estimates. Earlier saved targets and explicit effort overrides remain available.

Effort is estimated in person-days. Depth only adjusts preparation and analysis. Each activity is rounded up to a quarter-day after including participant volume. Meetings and presentations are rounded as separate totals. Rates are starting assumptions for team review.

Project backups use JSON version 5 and accept versions 1–5. Older apps cannot import the new format. Legacy hourly overrides use the saved workday length. Saved draft text is preserved until the designer regenerates or edits it. Review earlier approvals against the updated plan. Run `node check-planning.cjs` alongside the existing checks.

- Kickoff includes a facilitator-owned framing board with editable cards, pointer/keyboard movement, connections, section/story views, optional timers and Markdown summaries. The earlier form canvas and activity notes remain available for explicit reuse.
- Constrained entry and low-confidence framing share one alignment → standard/limited/stop flow. A mandate may be drafted as an email or presentation outline; only recorded client/sponsor validation completes its activity. Later material edits request review and preserve earlier mandate drafts.
- Project JSON includes the board, links, route history and mandate versions. Temporary exploration, saved projects and shared context fields work across the rebuilt stages.
- Previous/Next and direct journey links stay available with incomplete work; browsing never marks work complete or resumes a stopped intervention.

- Seven research stages: UX readiness, kickoff and framing, planning, data collection, analysis, restitution and decisions, retrospective and reuse.
- Context-driven objectives in every stage, with supporting guides nested beneath each objective. Intent, user access, constraints, selected methods and recorded difficulties shape the suggested objectives. Templates are reached through their guides or the dedicated menu.
- Thirteen methodology guides covering collection, qualitative and quantitative analysis, evidence confidence, sampling and research design. Each includes what to collect, practical steps, limitations and an illustrative example.
- A seven-section UX project framing canvas, reached through its kickoff guide, with section shortcuts, contextual tips and an explicit option to copy context into empty fields for review. Drafts are included in JSON backups and Markdown downloads.
- A method chooser based on the decision, available material, user access and constraints; options explain their prerequisites.
- Thirteen editable templates with autosaved drafts and Markdown downloads.
- Stage-specific advice for thirteen common difficulties, including missing users, messy or conflicting evidence and unsupported improvement claims.
- Twenty practical activities with preparation guidance, agendas, questions and expected outputs.
- Direct navigation and activity search, with every section available immediately.
- Eight common product problems to select, plus up to ten custom problems. Problem choices inform stage objectives, suggest relevant methods and highlight activities; custom wording stays as context and is framed before selecting methods. Existing manual method choices are retained.
- Repeatable persona / profile groups with separate full population and available counts. Compass estimates the count per activity and flags gaps in access.
- A finish date and provisional weekday timeline from the current stage through sharing, with time reserved for analysis. Dates and profile counts are included in project backups and Markdown exports.
- A short project-context form carried into each activity, with rule-based starting-point suggestions.
- Standard and constrained project routes, explicit evidence limitations and decision checkpoints.
- Workshop mode with a discussion timer, session notes, output capture and completion checks.
- Project options for resetting context while keeping activity work, or deleting a whole project. Both ask for confirmation and offer one-step Undo until reload or the next reset / deletion.
- Multiple projects with visible JSON export and import controls, plus Markdown briefs. Project files include context, notes, checklists, session scratchpads, completion status, method selections, difficulties and template drafts, and can restore work in a fresh browser.

## Publish with GitHub Pages

In this repository, open **Settings → Pages** and choose:

- Source: **Deploy from a branch**
- Branch: **main**
- Folder: **/docs**

Save the settings. GitHub will publish the contents of `docs/`. Publishing from **main → /(root)** also works: the root `index.html` forwards to `docs/` and preserves section links and query parameters. The project-site address is expected to be:

https://arnaudsyn.github.io/UXR-framework/

That address becomes usable after Pages is enabled and the first deployment succeeds. Subsequent changes to `docs/` on `main` are published automatically. There is no installation or build step. Asset paths are relative so the site works under the repository's URL path.

When preparing a release, update the version and UTC timestamp in `docs/version.json` and run `node build-standalone.cjs`. The build shows the release date and time in the Europe/Paris time zone and stamps asset URLs. The hosted app checks the manifest every five minutes while visible and offers a reload when a newer build is available. The portable copy shows its build details and works offline.

See [GitHub's publishing-source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Run locally

From the repository root:

```sh
python3 -m http.server 4173 --directory docs
```

Open http://localhost:4173. For a portable offline copy, open `research-compass.html` directly in a browser. Browser storage behaviour for local files can vary; export a backup before moving or replacing a local copy.

## Move saved projects from GPT Sites

Project data is stored in the visitor's browser, separately for each site address. Moving the website source does not transfer saved projects automatically.

1. Open the existing GPT Sites version in the browser where your project is saved.
2. Choose **Export project → Export project (.json)** and save the JSON file.
3. Open the GitHub Pages version.
4. Choose **Import project** and select that file.

Restore each project you want to bring across. A restore adds a separate project and preserves existing work. The old GPT Sites deployment is not removed by this migration.

## Edit and check

The deployed source lives in:

```text
docs/index.html   Page structure and dialogs
docs/styles.css   Layout, colours and responsive styles
docs/content.js   Stages and activity content
docs/knowledge.js Method guides, templates and contextual advice
docs/app.js       Navigation, project storage, workshop mode and exports
```

Run the existing state and rendering checks with Node.js:

```sh
node --check docs/app.js
node --check docs/kickoff.js
node --check docs/planning.js
node --check docs/content.js
node --check docs/knowledge.js
node build-standalone.cjs
node check-flow.cjs
node check-planning.cjs
```

The checks cover stage / activity rendering, conditional homepage order, visible completion, context routing, escaped user content, saved notes, workshop capture, actual file export / import in a fresh session, invalid-import handling, problem choices and custom-issue restoration, context-driven objectives and nested guide hierarchy, guide and template links, method prerequisites, stage-scoped advice, saved template drafts and resource search. They do not verify browser layout or end-to-end accessibility.

The standalone `research-compass.html` is a snapshot of the current version. If editing the source, use `docs/` as the source of truth; run `node build-standalone.cjs` before distributing an updated copy.

## Data and access

The toolkit has no backend, shared database, AI service or team synchronisation. Project details, notes and progress stay in browser local storage unless the visitor exports them. Keep identifiable participant evidence in an approved research repository and link to it in the toolkit.

This GitHub repository is public. A public GitHub Pages deployment does not inherit the owner-only access controls of the original GPT Sites deployment. Publishing the toolkit does not publish visitors' browser-stored projects.

No GPT Sites credentials, hosting identifiers, `.openai` metadata, browser data or project exports are included in this repository.

## Methodology and facilitation guidance

Guides and template structures were developed from the supplied UXR Creator, UXR-activities, UXR-Framework-reference and UXR-cadrage PDFs. The private reference files are not included in this public repository. Maze’s UX research guide is linked as further reading. Examples are illustrative, not findings from a real project.

Method suggestions are deterministic guidance based on explicit choices. They do not analyse project evidence or certify a study design. Advice appears from recorded difficulties and project constraints; update those inputs as the study changes. Session timings, agendas, measures and templates should be adapted to the question, the team, the decision and the applicable research practices.
