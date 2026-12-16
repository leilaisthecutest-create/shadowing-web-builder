---
name: shadowing-web-builder
description: Turn a real YouTube video or a user-provided transcript into a template-locked sentence-by-sentence English Shadowing practice website matching the bundled Shadowing Lab design, with verified timestamps, official embedded playback, Chinese translations, contextual clickable word meanings, speed and loop controls, browser recording, progress persistence, responsive design, and deployment instructions. Use when users ask to create, build, adapt, or replace a Shadowing/跟读/逐句精听/口语模仿 webpage from a video segment, or want the same Shadowing Lab product applied to new authentic video material.
---

# Shadowing Web Builder

Build a polished, runnable Shadowing site from authentic video captions. Preserve the bundled Shadowing Lab product exactly; this is a content-replacement workflow, not a website-redesign workflow. Never invent captions, timestamps, scores, or pronunciation feedback.

## Non-negotiable template rule

- Always create the output with `scripts/scaffold_shadowing_site.py`. Do not write a new page from scratch and do not substitute another website template, design system, dashboard, editorial layout, course portal, or visualization skill.
- Treat `assets/frontend-template/app/page.tsx` and `assets/frontend-template/app/globals.css` as locked product assets. Change only the documented placeholders, transcript data, glossary entries, contextual Chinese translations, source metadata, and error copy required by the new video.
- Do not change the component hierarchy, control placement, palette, typography scale, card geometry, desktop grid, mobile breakpoint behavior, or feature set unless the user explicitly asks for a redesign.
- Read `references/visual-contract.md` before scaffolding. Run `scripts/validate_template_fidelity.py <output-project>` after all edits. A successful production build alone is not sufficient.

## Workflow

1. Collect the video URL, exact start/end range, source attribution, learner audience, and preferred output location. Infer sensible visual and learning defaults when omitted.
2. Resolve every bundled path relative to this `SKILL.md` directory, never relative to the user's project. Run `scripts/validate_resources.py` before the first build; stop and report the missing relative path if it fails.
3. For YouTube, retrieve caption cues without downloading media. Run `scripts/fetch_youtube_transcript.py` when its dependency is available. If caption retrieval fails, create the schema from `assets/transcript.template.json`, show exactly where the user should paste verified cues, and continue building the functional site.
4. Keep only cues intersecting the requested range. Merge adjacent cues at real cue boundaries into natural 3–10 second sentences or short thought groups. Do not estimate new audio boundaries. Read `references/transcript-schema.md` before preparing final transcript data.
5. Produce concise contextual Chinese translations. Build a normalized glossary for every clickable English token; define names and specialist terms in context. Do not silently fall back to meaningless generic definitions.
6. Read `references/visual-contract.md`, then create the project by running `scripts/scaffold_shadowing_site.py` with the real video metadata. Do not recreate or reinterpret the UI. Build the site with the YouTube IFrame Player API. Never download, re-upload, or redistribute source audio/video.
7. Include sentence playback with accurate stop-at-end behavior, 1/3/5 loops with a 0.8–1 second gap, 0.75×/1×/1.25× rates, English and Chinese toggles, Listen/Read & Repeat/Shadowing/Recall modes, automatic-next toggle, recording and playback through MediaRecorder, completion states, localStorage progress, source attribution, responsive layout, and a simplified presentation mode.
8. Make recordings session-local and never upload them. Request microphone permission only after the learner clicks record. Never fabricate pronunciation scores.
9. Run `scripts/validate_template_fidelity.py <output-project>`, validate the build, and complete all applicable checks in `references/quality-checklist.md`. Keep transcript, video ID, time-range validation, source label, and displayed practice range in sync.
10. Provide a local preview and clear deployment instructions. Publish only with user authorization and available hosting permissions.

## Reusable resources

- Use `scripts/fetch_youtube_transcript.py` to export real caption cues for a requested interval. If its import is unavailable, install `scripts/requirements.txt` into an isolated temporary environment rather than modifying the user's global Python.
- Use `scripts/scaffold_shadowing_site.py` to copy and configure the complete frontend template.
- Use `scripts/validate_resources.py` to verify that every required bundled resource is present and non-empty.
- Use `scripts/validate_template_fidelity.py` to reject outputs that omit or replace the original product structure and styling.
- Read `references/transcript-schema.md` for cue provenance, segmentation rules, JSON fields, and glossary coverage.
- Read `references/quality-checklist.md` before final delivery.
- Read `references/resource-map.md` when locating, copying, or repairing bundled resources.
- Read `references/visual-contract.md` before creating or editing the output.
- Use `assets/frontend-template/` as the mandatory product implementation. Replace every video-specific constant and transcript entry; never ship its sample data unchanged for another video.
- Use `assets/transcript.template.json` when verified captions are unavailable.

## Failure behavior

- If the YouTube API fails, keep an obvious player error state and the original-video link.
- If captions are unavailable, do not infer speech from titles, descriptions, blogs, or memory. Deliver the site with a visible missing-data state and transcript template.
- Reject invalid segments where start/end are non-numeric, outside the requested range, or `end <= start`.
- Explain that MediaRecorder requires a supported browser, HTTPS or localhost, and microphone permission.
- If the requested environment cannot run the bundled template, explain the incompatibility and ask before changing frameworks or visual structure. Do not silently deliver a different product.
