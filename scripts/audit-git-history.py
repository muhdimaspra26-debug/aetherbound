#!/usr/bin/env python3
"""Scan every reachable Git blob for credentials and common-format PII patterns without printing values."""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

MAX_BLOB_BYTES = 10 * 1024 * 1024
PATTERNS = {
    "private-key-header": re.compile(rb"-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----"),
    "github-token": re.compile(rb"\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,})\b"),
    "aws-access-key-id": re.compile(rb"\bAKIA[0-9A-Z]{16}\b"),
    "google-api-key": re.compile(rb"\bAIza[0-9A-Za-z_-]{35}\b"),
    "slack-token": re.compile(rb"\bxox[baprs]-[A-Za-z0-9-]{10,}\b"),
    "stripe-secret-key": re.compile(rb"\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{16,}\b"),
    "jwt-like-token": re.compile(rb"\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b"),
    "credential-assignment": re.compile(
        rb"(?i)(?:api[_-]?key|access[_-]?token|client[_-]?secret|password|secret)\s*[:=]\s*['\"]?([A-Za-z0-9/+_=-]{16,})"
    ),
    "credential-url": re.compile(rb"https?://[^/\s:@]+:[^/\s@]+@"),
    "email-address": re.compile(rb"\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b", re.IGNORECASE),
    "indonesian-mobile-number": re.compile(rb"(?<![A-Za-z0-9])(?:\+?62[\s.-]?|0)8[1-9](?:[\s().-]?\d){7,11}(?!\d)"),
}


def git(args: list[str], input_bytes: bytes | None = None) -> bytes:
    result = subprocess.run(
        ["git", *args], input=input_bytes, stdout=subprocess.PIPE,
        stderr=subprocess.PIPE, check=True,
    )
    return result.stdout


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", default="history-security-audit.json")
    parser.add_argument("--fail-on-findings", action="store_true")
    args = parser.parse_args()

    object_listing = git(["rev-list", "--objects", "--all"]).decode("utf-8", "replace")
    object_paths: dict[str, str] = {}
    for line in object_listing.splitlines():
        parts = line.split(" ", 1)
        if parts:
            object_paths.setdefault(parts[0], parts[1] if len(parts) > 1 else "(path unavailable)")

    object_ids = list(object_paths)
    if not object_ids:
        raise RuntimeError("No Git objects were found; ensure the checkout has reachable refs.")

    metadata = git(
        ["cat-file", "--batch-check=%(objectname) %(objecttype) %(objectsize)"],
        ("\n".join(object_ids) + "\n").encode(),
    ).decode("ascii", "replace")
    blobs: list[tuple[str, str, int]] = []
    oversized = 0
    for line in metadata.splitlines():
        fields = line.split()
        if len(fields) != 3 or fields[1] != "blob":
            continue
        oid, _, size_text = fields
        size = int(size_text)
        if size > MAX_BLOB_BYTES:
            oversized += 1
            continue
        blobs.append((oid, object_paths.get(oid, "(path unavailable)"), size))

    cat_file = subprocess.Popen(
        ["git", "cat-file", "--batch"], stdin=subprocess.PIPE,
        stdout=subprocess.PIPE, stderr=subprocess.PIPE,
    )
    assert cat_file.stdin is not None and cat_file.stdout is not None
    findings: list[dict[str, str]] = []
    binary_skipped = 0
    scanned = 0
    try:
        for oid, path, expected_size in blobs:
            cat_file.stdin.write((oid + "\n").encode())
            cat_file.stdin.flush()
            header = cat_file.stdout.readline().split()
            if len(header) < 3 or header[1] != b"blob":
                raise RuntimeError(f"Unexpected cat-file response for object {oid}.")
            size = int(header[2])
            content = cat_file.stdout.read(size)
            cat_file.stdout.read(1)
            if len(content) != expected_size:
                raise RuntimeError(f"Truncated blob {oid}: expected {expected_size}, got {len(content)}.")
            if b"\x00" in content[:8192]:
                binary_skipped += 1
                continue
            scanned += 1
            for name, pattern in PATTERNS.items():
                if pattern.search(content):
                    findings.append({"blob": oid, "path": path, "pattern": name})
    finally:
        cat_file.stdin.close()
        cat_file.wait(timeout=30)

    report = {
        "scope": "unique Git blobs reachable from all refs available in this checkout",
        "blob_count": len(blobs),
        "text_blobs_scanned": scanned,
        "binary_blobs_skipped": binary_skipped,
        "oversized_blobs_skipped": oversized,
        "pattern_families": list(PATTERNS),
        "finding_count": len(findings),
        "findings": findings,
        "limitations": [
            "This is heuristic secret and common-format PII pattern scanning, not semantic PII review.",
            "Binary blobs and blobs larger than 10 MiB are skipped.",
            "Unrecognized token formats and secrets split across files are not detected.",
            "Only refs fetched into the current checkout are included.",
        ],
    }
    Path(args.output).write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(
        f"Git history scan: {scanned} text blobs scanned; {binary_skipped} binary and "
        f"{oversized} oversized blobs skipped; {len(findings)} heuristic findings."
    )
    for finding in findings:
        print(f"FINDING {finding['pattern']} path={finding['path']} blob={finding['blob']}")
    return 1 if args.fail_on_findings and findings else 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"Git history scan failed: {type(exc).__name__}: {exc}", file=sys.stderr)
        raise SystemExit(2)
