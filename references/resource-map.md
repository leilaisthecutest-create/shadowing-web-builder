# Bundled resource map

Resolve all paths from the directory containing `SKILL.md`.

| Relative path | Purpose | Required use |
|---|---|---|
| `scripts/fetch_youtube_transcript.py` | Retrieve authentic YouTube caption cues for a bounded interval | Run for YouTube input when captions are available |
| `scripts/requirements.txt` | Declare the caption script's Python dependency | Install in an isolated temporary environment when needed |
| `scripts/scaffold_shadowing_site.py` | Copy the complete frontend template and replace video metadata placeholders | Prefer for new projects |
| `scripts/validate_resources.py` | Check every required companion file | Run before first use and after repairing the Skill |
| `scripts/validate_template_fidelity.py` | Reject structural or visual drift from Shadowing Lab | Run after output edits and before build delivery |
| `references/transcript-schema.md` | Timestamp provenance, segmentation, JSON, and glossary rules | Read before creating transcript data |
| `references/quality-checklist.md` | Functional, responsive, safety, and delivery checks | Read before final delivery |
| `references/visual-contract.md` | Locked layout, palette, hierarchy, and allowed content changes | Read before scaffolding or editing |
| `assets/transcript.template.json` | Safe empty fallback when captions cannot be verified | Copy instead of inventing captions |
| `assets/frontend-template/` | Complete React/Vinext frontend project | Scaffold or copy for the output site |

The frontend template includes application code, metadata, build configuration, Worker entry point, hosting metadata, and a placeholder transcript. Do not treat `transcript.sample.json` as input for another video.
