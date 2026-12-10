# FUTO Central

A student-first public information guide for the Federal University of Technology, Owerri (FUTO).

**Repository:** https://github.com/henrymeraldcompany-bit/futo-central  
**University source of truth:** https://futo.edu.ng/

## Implemented in this release
- Responsive mobile/desktop application shell with navigation and universal local search.
- Overview dashboard, admissions guidance and a preliminary checklist.
- Separate public Schools and Departments directory and University Admission Office programme groupings.
- Approximate campus reference map with explicit accuracy limitations.
- Student guides for new registration, hostel allocation, course registration, eLearning and transcript services.
- 2026/2027 academic calendar highlights from the official calendar page.
- Research/innovation highlights, selected official news and staff-portal snapshot.
- Official link directory, source register, data coverage and information-quality notes.
- Interactive Three.js reconstruction of the actual FUTO Senate Building, based on the official FUTO Resources photograph. The model includes the taller administration block, connected lower wing, pitched roofs, blue glazing, forecourt, landscaping and Nigerian flags; unseen dimensions and elevations are illustrative.
- A sticky desktop campus scene with a scroll-linked orbit through four story chapters, plus manual drag-to-orbit interaction.
- Motion throughout the site: scroll reveals, route transitions, perspective card interactions, global scroll progress and mobile/reduced-motion adjustments.
- Installable PWA manifest and offline shell service worker.
- GitHub Actions workflow for GitHub Pages.

## Important boundaries
FUTO Central is an independent guide. It is not the official FUTO portal and does not control admissions, CAPS decisions, payments, course registration, hostel allocation, results or transcripts.

The homepage 3D scene is an illustrative reconstruction of FUTO's actual Senate Building, based on the official FUTO Resources photograph at https://resources.futo.edu.ng/wp-content/uploads/2023/03/senate-building-1024x684.webp. It is not a measured architectural survey; unseen dimensions and elevations are approximations. The photograph is displayed alongside the model and remains as the fallback when WebGL or the Three.js CDN is unavailable.

This release is a static frontend:
- No authentication or private student database.
- No payment collection.
- No privileged CMS or secure admin login.
- No official live API integrations.
- No private student records are collected.
- The admissions checklist is not an eligibility certificate or admission predictor.
- No old-session cut-off values are presented as current-session requirements.
- The campus map pin is approximate; building-level pins and pedestrian routes have not been field-verified.

## GitHub Pages
1. Open repository Settings → Pages.
2. Under Build and deployment, select GitHub Actions.
3. Push to main or re-run the Pages workflow to publish.
4. The expected URL is https://henrymeraldcompany-bit.github.io/futo-central/.

The Pages workflow is included at .github/workflows/pages.yml. GitHub Pages may need its source setting enabled once by a repository administrator.

## Project structure
- index.html — application shell.
- assets/css/styles.css — responsive design system.
- assets/js/app.js — navigation, views, filters, local search and checklist.
- assets/js/scene3d.js — Three.js architectural model, pointer/scroll camera motion and homepage reveal effects.
- assets/css/experience.css — cinematic theme, 3D stage and responsive interaction styling.
- assets/js/data.js — structured content with source URLs and verification notes.
- manifest.webmanifest and service-worker.js — PWA/offline shell.
- docs/ — data governance, proposed data model and completion roadmap.

## Local development
Plain HTML, CSS and JavaScript. No package installation or build step is required. Serve this directory with any static HTTP server.

## Content update rules
- Prefer official FUTO and JAMB sources.
- Record publication date, retrieval date, source URL and academic session for dynamic facts.
- Do not infer complete course requirements from general school descriptions.
- Do not carry over admission cut-offs, fees, hostel availability or dates from an older session.
- Keep conflicting institutional classifications separate until FUTO reconciles them.
- Never invent campus buildings, coordinates, emergency contacts or staff contacts.
- Never place service-role credentials or private API keys in browser JavaScript.

## Relationship to FUTO Maps
FUTO Central is a separate repository and application. It does not modify or deploy the futo-maps repository.


## Additional information areas
- University profile with current Vice-Chancellor strategy, history, motto, vision, mission and core values.
- Fees and scholarship guidance with official invoice and announcement links; no unofficial amounts or unverified awards.
- Official policy/document directory, including directly linked FUTO AI Policy (2026) and NERD policy PDF, plus homepage-listed policy links.
- Student welfare page with public SUG and Health Services-related announcements; unverified emergency telephone numbers are deliberately omitted.
- Careers/vacancies and FUTO Alumni Association information, with notice-date cautions.
- Historical events archive and a local knowledge finder. The knowledge finder searches the published local guide; it is not an AI chatbot or live university API.
- The current Vice-Chancellor's 2026 strategic blueprint is sourced to FUTO's official news publication.

- FUTO's FUTOSpace open-access repository link and the reported 2026 Student Union executive snapshot.
