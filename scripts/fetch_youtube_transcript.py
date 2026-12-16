#!/usr/bin/env python3
"""Export authentic YouTube caption cues intersecting a requested interval."""

import argparse
import json
import sys


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("video_id", help="YouTube video ID, not a full URL")
    parser.add_argument("--start", type=float, required=True, help="Start in seconds")
    parser.add_argument("--end", type=float, required=True, help="End in seconds")
    parser.add_argument("--language", default="en")
    parser.add_argument("--output", default="-")
    args = parser.parse_args()
    if args.start < 0 or args.end <= args.start:
        parser.error("Require 0 <= start < end")

    try:
        from youtube_transcript_api import YouTubeTranscriptApi
    except ImportError:
        print("Install dependency: python3 -m pip install youtube-transcript-api", file=sys.stderr)
        return 2

    try:
        transcript = YouTubeTranscriptApi().fetch(args.video_id, languages=[args.language])
    except Exception as exc:
        print(f"Caption retrieval failed: {exc}", file=sys.stderr)
        return 3

    cues = []
    for cue in transcript:
        cue_end = cue.start + cue.duration
        if cue.start < args.end and cue_end > args.start:
            cues.append({
                "text": cue.text,
                "start": round(max(cue.start, args.start), 3),
                "end": round(min(cue_end, args.end), 3),
                "sourceStart": round(cue.start, 3),
                "sourceDuration": round(cue.duration, 3),
            })

    result = {
        "videoId": args.video_id,
        "language": args.language,
        "range": {"start": args.start, "end": args.end},
        "provenance": "YouTube caption track; unmerged raw cues",
        "cues": cues,
    }
    payload = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
    if args.output == "-":
        sys.stdout.write(payload)
    else:
        with open(args.output, "w", encoding="utf-8") as handle:
            handle.write(payload)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
