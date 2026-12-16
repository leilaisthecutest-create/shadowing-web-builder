#!/usr/bin/env python3
"""Validate all companion resources required by this skill."""

from pathlib import Path
import sys


SKILL_ROOT = Path(__file__).resolve().parent.parent
REQUIRED = (
    "SKILL.md",
    "agents/openai.yaml",
    "scripts/fetch_youtube_transcript.py",
    "scripts/requirements.txt",
    "scripts/scaffold_shadowing_site.py",
    "scripts/validate_template_fidelity.py",
    "references/transcript-schema.md",
    "references/quality-checklist.md",
    "references/resource-map.md",
    "references/visual-contract.md",
    "assets/transcript.template.json",
    "assets/frontend-template/package.json",
    "assets/frontend-template/app/page.tsx",
    "assets/frontend-template/app/layout.tsx",
    "assets/frontend-template/app/globals.css",
    "assets/frontend-template/app/glossary.ts",
    "assets/frontend-template/public/transcript.json",
    "assets/frontend-template/next.config.ts",
    "assets/frontend-template/vite.config.ts",
    "assets/frontend-template/tsconfig.json",
    "assets/frontend-template/postcss.config.mjs",
    "assets/frontend-template/worker/index.ts",
    "assets/frontend-template/build/sites-vite-plugin.ts",
    "assets/frontend-template/.openai/hosting.json",
)


def main() -> int:
    failures = []
    for relative in REQUIRED:
        path = SKILL_ROOT / relative
        if not path.is_file():
            failures.append(f"MISSING {relative}")
        elif path.stat().st_size == 0:
            failures.append(f"EMPTY   {relative}")
    if failures:
        print("Shadowing skill resource validation failed:", file=sys.stderr)
        print("\n".join(failures), file=sys.stderr)
        return 1
    print(f"OK: {len(REQUIRED)} required Shadowing resources are present.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
