# Delivery checklist

- Project was created from `assets/frontend-template/` through the bundled scaffold script, not designed from scratch.
- `scripts/validate_template_fidelity.py <project>` passes after all content edits.
- Hero, video/control two-column workspace, stacked sentence cards, practice instructions, palette, and typography match `references/visual-contract.md`.

- Video uses the official embed and cues at the requested start.
- Every transcript segment has verified `start`, `end`, English text, Chinese translation, and keywords.
- No segment lies outside the requested interval or has `end <= start`.
- Clicking a sentence seeks and plays only its interval, then pauses.
- Loop 3 and loop 5 complete with a short speaking gap and can be stopped.
- Speed changes take effect immediately.
- English and Chinese visibility controls work; Recall shows prompts rather than the full answer.
- Every visible English word opens a useful contextual Chinese definition.
- Recording handles permission denial, unsupported browsers, stop, playback, replacement, and deletion.
- Recordings are not uploaded and no invented score is shown.
- Completion, mode, speed, subtitle preferences, and progress survive refresh.
- Demo mode keeps only presentation-critical controls.
- Missing transcript, player failure, invalid timestamps, and microphone errors have visible messages.
- Desktop and a 390px mobile viewport have no horizontal overflow.
- Source channel, original title, and external link are visible.
- Production build succeeds and the preview loads transcript data.
