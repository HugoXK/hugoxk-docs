#!/usr/bin/env python3
"""Point docs.<product>.hugoxk.online at GitHub Pages.

GitHub Pages terminates TLS for its custom domains, so these records must be
DNS-only CNAMEs to hugoxk.github.io. A proxied record would put the two-label
name back behind Cloudflare's one-label wildcard certificate and the TLS
handshake would fail.

Usage:
    CF_API_TOKEN=... python3 scripts/cloudflare-dns.py
    CF_API_TOKEN=... python3 scripts/cloudflare-dns.py --apply

Without --apply the script only prints what it would change.
"""
from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request

API = "https://api.cloudflare.com/client/v4"
ZONE = "hugoxk.online"
TARGET = "hugoxk.github.io"
PRODUCTS = ["janus", "latent", "lares", "daythread"]
WANTED_TYPES = {"A", "AAAA", "CNAME"}


def token() -> str:
    value = os.environ.get("CF_API_TOKEN") or os.environ.get("CLOUDFLARE_API_TOKEN") or ""
    if not value:
        sys.exit("set CF_API_TOKEN (Cloudflare API token with Zone.DNS edit)")
    return value.strip()


def call(method: str, path: str, body: dict | None = None) -> dict:
    data = json.dumps(body).encode() if body is not None else None
    request = urllib.request.Request(
        API + path,
        data=data,
        method=method,
        headers={
            "Authorization": "Bearer " + token(),
            "Content-Type": "application/json",
            "User-Agent": "hugoxk-docs-dns",
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            payload = json.loads(response.read().decode())
    except urllib.error.HTTPError as error:
        detail = error.read().decode("utf-8", "replace")
        sys.exit(f"Cloudflare API {method} {path} failed: HTTP {error.code}: {detail[:300]}")
    if not payload.get("success"):
        sys.exit(f"Cloudflare API {method} {path} failed: {payload.get('errors')}")
    return payload


def zone_id() -> str:
    result = call("GET", f"/zones?name={ZONE}")["result"]
    if not result:
        sys.exit(f"zone {ZONE} not found for this token")
    return result[0]["id"]


def records(zone: str, name: str) -> list[dict]:
    query = urllib.parse.urlencode({"name": name, "per_page": 100})
    return call("GET", f"/zones/{zone}/dns_records?{query}")["result"]


def main() -> None:
    apply = "--apply" in sys.argv[1:]
    zone = zone_id()
    for product in PRODUCTS:
        name = f"docs.{product}.hugoxk.online"
        existing = records(zone, name)
        print(f"\n{name}")
        if not existing:
            print(f"  create CNAME -> {TARGET} (DNS only)")
            if apply:
                call("POST", f"/zones/{zone}/dns_records", {
                    "type": "CNAME", "name": name, "content": TARGET,
                    "ttl": 1, "proxied": False,
                })
            continue
        for record in existing:
            rtype = record["type"]
            if rtype in WANTED_TYPES:
                if rtype == "CNAME" and record.get("content") == TARGET and not record.get("proxied"):
                    print("  already correct: CNAME -> %s (DNS only)" % TARGET)
                    continue
                print(f"  replace {rtype} {record.get('content')} proxied={record.get('proxied')}")
                if apply:
                    call("DELETE", f"/zones/{zone}/dns_records/{record['id']}")
            else:
                print(f"  keep {rtype} {record.get('content')} (not a host record)")
        if apply:
            has_cname = any(r["type"] == "CNAME" and r.get("content") == TARGET and not r.get("proxied")
                            for r in records(zone, name))
            if not has_cname:
                call("POST", f"/zones/{zone}/dns_records", {
                    "type": "CNAME", "name": name, "content": TARGET,
                    "ttl": 1, "proxied": False,
                })
    if not apply:
        print("\nDry run. Re-run with --apply to change DNS.")


if __name__ == "__main__":
    main()
