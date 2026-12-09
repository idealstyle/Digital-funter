"""Starter research connectors: arXiv and World Bank public data.

These endpoints retrieve source metadata/data only; they do not generate answers
or claim citations to documents that have not been retrieved.
"""
from typing import Any

import httpx
from fastapi import APIRouter, HTTPException, Query

router = APIRouter(prefix="/research", tags=["research"])
TIMEOUT = 15.0


@router.get("/arxiv")
async def search_arxiv(q: str = Query(min_length=2, max_length=200), limit: int = Query(default=5, ge=1, le=10)) -> dict[str, Any]:
    """Search arXiv papers and return stable identifiers and source links."""
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            response = await client.get(
                "https://export.arxiv.org/api/query",
                params={"search_query": f"all:{q}", "start": 0, "max_results": limit},
                headers={"User-Agent": "DigitalFunter/0.1 (open research assistant)"},
            )
            response.raise_for_status()
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="arXiv source is temporarily unavailable.") from exc

    # arXiv responds in Atom XML. Parse with stdlib to avoid adding a dependency.
    import xml.etree.ElementTree as ET
    try:
        root = ET.fromstring(response.text)
    except ET.ParseError as exc:
        raise HTTPException(status_code=502, detail="arXiv returned an unreadable response.") from exc
    ns = {"atom": "http://www.w3.org/2005/Atom"}
    papers = []
    for entry in root.findall("atom:entry", ns):
        link = entry.find("atom:id", ns)
        title = entry.find("atom:title", ns)
        summary = entry.find("atom:summary", ns)
        authors = [a.findtext("atom:name", default="", namespaces=ns) for a in entry.findall("atom:author", ns)]
        papers.append({
            "title": " ".join((title.text if title is not None else "").split()),
            "summary": " ".join((summary.text if summary is not None else "").split()),
            "url": link.text if link is not None else "",
            "authors": authors,
            "published": entry.findtext("atom:published", default="", namespaces=ns),
            "source": "arXiv",
        })
    return {"query": q, "count": len(papers), "results": papers}


@router.get("/world-bank/{country}/{indicator}")
async def world_bank_indicator(
    country: str = Query(default="pak", min_length=2, max_length=3),
    indicator: str = Query(default="SP.POP.TOTL", min_length=3, max_length=32),
    date_range: str = Query(default="2019:2025", pattern=r"^\\d{4}:\\d{4}$"),
) -> dict[str, Any]:
    """Retrieve indicator observations from the World Bank API (no key required)."""
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            response = await client.get(
                f"https://api.worldbank.org/v2/country/{country}/indicator/{indicator}",
                params={"format": "json", "date": date_range, "per_page": 100},
            )
            response.raise_for_status()
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="World Bank source is temporarily unavailable.") from exc
    try:
        payload = response.json()
        observations = payload[1] if isinstance(payload, list) and len(payload) > 1 else []
        rows = [{
            "country": item.get("country", {}).get("value"),
            "year": item.get("date"),
            "value": item.get("value"),
            "indicator": item.get("indicator", {}).get("value"),
            "source_url": f"https://api.worldbank.org/v2/country/{country}/indicator/{indicator}",
        } for item in observations if isinstance(item, dict)]
    except (ValueError, TypeError, IndexError) as exc:
        raise HTTPException(status_code=502, detail="World Bank returned an unexpected response.") from exc
    return {"country": country, "indicator": indicator, "count": len(rows), "results": rows}
