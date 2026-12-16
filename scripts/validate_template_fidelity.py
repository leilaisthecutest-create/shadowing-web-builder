#!/usr/bin/env python3
"""Reject generated projects that drift from the bundled Shadowing Lab product."""

from pathlib import Path
import argparse
import sys


PAGE_MARKERS = (
    'className={demoMode ? "app demo-mode" : "app"}',
    'className="hero"',
    'Shadowing Lab',
    'Shadowing English Practice',
    'className="workspace"',
    'className="video-column"',
    'className="practice-panel"',
    'className="mode-grid settings-extra"',
    'className="sentence-list"',
    'className={`sentence-card ${isActive ? "active" : ""}`}',
    'className="how-to settings-extra"',
    'MediaRecorder',
    'localStorage',
    'youtube.com/iframe_api',
)

CSS_MARKERS = (
    '--blue:#5267e8',
    '--violet:#7558d9',
    '.hero { background:linear-gradient',
    'grid-template-columns:minmax(0,1.6fr) minmax(300px,.85fr)',
    '.sentence-card.active',
    '.demo-mode',
    '@media (max-width:800px)',
)

FORBIDDEN_MARKERS = (
    'curriculum-sidebar',
    'transcript-rail',
    'course-dashboard',
    'font-family:serif',
)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("project", type=Path)
    args = parser.parse_args()
    page_path = args.project / "app" / "page.tsx"
    css_path = args.project / "app" / "globals.css"
    failures = []
    if not page_path.is_file():
        failures.append("MISSING app/page.tsx")
    if not css_path.is_file():
        failures.append("MISSING app/globals.css")
    if failures:
        print("\n".join(failures), file=sys.stderr)
        return 1

    page = page_path.read_text(encoding="utf-8")
    css = css_path.read_text(encoding="utf-8")
    for marker in PAGE_MARKERS:
        if marker not in page:
            failures.append(f"PAGE CONTRACT MISSING: {marker}")
    for marker in CSS_MARKERS:
        if marker not in css:
            failures.append(f"CSS CONTRACT MISSING: {marker}")
    combined = (page + "\n" + css).lower()
    for marker in FORBIDDEN_MARKERS:
        if marker in combined:
            failures.append(f"FORBIDDEN REDESIGN MARKER: {marker}")

    if failures:
        print("Shadowing template fidelity validation failed:", file=sys.stderr)
        print("\n".join(failures), file=sys.stderr)
        return 1
    print("OK: Shadowing Lab page structure and visual contract are intact.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
