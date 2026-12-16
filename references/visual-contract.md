# Shadowing Lab visual and product contract

Use the bundled files as the source of truth. This reference clarifies what must remain recognizable when the video content changes.

## Required page structure

1. Keep the light blue-purple gradient hero with the `SH` gradient brand mark, `Shadowing Lab` label, presentation-mode button, large `Shadowing English Practice` heading, Chinese subtitle, lesson title, and requested time range.
2. Keep the first workspace as a two-column desktop grid: a large 16:9 official YouTube player and source row on the left; a compact white practice-control card on the right.
3. Keep progress, four learning modes, playback speed, loop count, English toggle, Chinese toggle, automatic-next toggle, and the gradient `开始练习` button inside the right practice card.
4. Keep `逐句练习` below the video workspace as full-width stacked sentence cards. Each card must show number, time range, large English sentence, optional Chinese translation, playback, loop, recording, recording playback/deletion, and completion state.
5. Keep the blue-violet active-card border and left accent; use rounded white cards, subtle grey-blue borders, and restrained shadows on a very light neutral background.
6. Keep the four-step `如何练习` section and reset-progress footer below the sentence list.
7. Keep presentation mode as the same page with larger typography and nonessential settings hidden. Do not turn it into a separate route.
8. Keep the mobile layout as one column at the existing breakpoint, with no horizontal overflow.

## Locked visual language

- Background: near-white/light grey-blue, not cream or yellow.
- Accent: blue-to-violet gradient, not dark green, brown, or editorial olive.
- Typography: modern sans-serif with a large compact hero; do not introduce display serifs.
- Cards: 18px rounded white surfaces with subtle borders and shadows.
- Information architecture: video + control card, then stacked sentence cards. Do not introduce a curriculum sidebar, transcript rail, dashboard navigation, magazine masthead, or dense split-pane reader.

## Allowed changes

- YouTube video ID, source name, original title, exact start/end range.
- Verified transcript segments, Chinese translations, keywords, and contextual glossary.
- The count of sentence cards and resulting progress denominator.
- Error text when a platform-specific limitation requires it.

## Prohibited unless the user explicitly requests redesign

- Replacing `Shadowing English Practice` or `Shadowing Lab` branding.
- Moving modes into a tab bar under the video.
- Moving the sentence list into a narrow scrollable side rail.
- Replacing the practice page with a five-step course, lesson dashboard, or output framework.
- Removing recording, progress persistence, subtitle controls, auto-next, demo mode, or the practice instructions.
- Selecting a new palette, font family, layout system, or component library.

When uncertain, preserve the existing component and CSS rather than improving or reinterpreting it.
