# Transcript preparation

## Provenance rules

- Accept timestamps from the platform caption track, an official transcript with timestamps, or a user-provided timed transcript.
- Preserve source cue boundaries when merging. A merged segment starts at the first included cue start and ends at the last included cue end.
- Clip only at the user's exact outer range. Never guess a word-level boundary.
- Do not reconstruct missing captions from summaries, blog posts, or likely wording.

## Segmentation

- Target 3–10 seconds per practice segment.
- Prefer complete sentences; otherwise split at natural clauses, pauses, lists, or contrast markers.
- Avoid fragments shorter than 2 seconds unless they are meaningful conversational responses.
- Preserve contractions, names, spelling, and speaker intent from the source.

## Final JSON

```json
{
  "videoId": "REAL_ID",
  "source": "Channel or publisher",
  "title": "Original video title",
  "range": { "start": 0, "end": 30 },
  "provenance": "Exact caption source and retrieval date",
  "segments": [
    {
      "id": 1,
      "start": 0.0,
      "end": 4.2,
      "text": "Verified English caption.",
      "zh": "自然简洁的中文翻译。",
      "keywords": ["verified", "caption"]
    }
  ]
}
```

## Glossary

- Normalize curly apostrophes to straight apostrophes and strip punctuation before lookup.
- Cover every English token rendered as clickable.
- Translate function words briefly; explain phrasal verbs and idioms as units in the relevant word entry.
- Identify proper names instead of pretending they have lexical meanings.
- Use the contextual sense, not every possible dictionary sense.
