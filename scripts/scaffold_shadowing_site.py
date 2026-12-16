#!/usr/bin/env python3
"""Copy the bundled frontend template and fill video-specific placeholders."""

import argparse
from pathlib import Path
import shutil
import sys


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    parser.add_argument("--video-id", required=True)
    parser.add_argument("--start", required=True, type=float)
    parser.add_argument("--end", required=True, type=float)
    parser.add_argument("--source", required=True)
    parser.add_argument("--title", required=True)
    args = parser.parse_args()
    if args.start < 0 or args.end <= args.start:
        parser.error("Require 0 <= start < end")
    if args.output.exists() and any(args.output.iterdir()):
        print(f"Refusing to overwrite non-empty directory: {args.output}", file=sys.stderr)
        return 2

    root = Path(__file__).resolve().parent.parent
    template = root / "assets" / "frontend-template"
    if not template.is_dir():
        print(f"Missing template: {template}", file=sys.stderr)
        return 3
    args.output.mkdir(parents=True, exist_ok=True)
    shutil.copytree(template, args.output, dirs_exist_ok=True)

    replacements = {
        "__VIDEO_ID__": args.video_id,
        "__START_SECONDS__": str(args.start),
        "__END_SECONDS__": str(args.end),
        "__SOURCE__": args.source,
        "__VIDEO_TITLE__": args.title,
    }
    text_suffixes = {".ts", ".tsx", ".js", ".mjs", ".json", ".md", ".css"}
    for path in args.output.rglob("*"):
        if path.is_file() and path.suffix in text_suffixes:
            text = path.read_text(encoding="utf-8")
            for key, value in replacements.items():
                text = text.replace(key, value)
            path.write_text(text, encoding="utf-8")
    print(args.output.resolve())
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
