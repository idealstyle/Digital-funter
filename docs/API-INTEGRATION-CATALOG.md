# Digital Funter — Curated Public API Integration Catalog

**Purpose:** Shortlist APIs discovered from [public-apis/public-apis](https://github.com/public-apis/public-apis) for evaluating Digital Funter's Pakistan-first AI assistant, Deep Research, utility features, and future advertising platform.

> Important: this is an evaluation catalog, not a claim that every provider is free, production-ready, available in Pakistan, or already integrated. Before enabling a provider, verify its current documentation, pricing/free quota, API key requirements, rate limits, data license/attribution, availability, and permitted commercial use. Never expose secret keys in frontend code.

## Priority 0 — foundational services (not replaced by the Public APIs list)

| Component | Recommended service | Role | Note |
|---|---|---|---|
| Authentication | Supabase Auth (Google OAuth) | Sign in/up and identity | Configure Google OAuth and redirect URLs in Supabase/Vercel. |
| Chat persistence | Supabase PostgreSQL + RLS | Store conversations/messages per user | Use backend authorization and RLS policies; do not rely on browser-only storage. |
| Files/reports | Supabase Storage | Save user documents/research exports | Private buckets and user-scoped policies. |
| AI generation | Current configured Gemini provider, with a provider abstraction later | Generate chat/research prose | API quotas/costs are separate from public API directory. |
| Web search orchestration | Dedicated search provider/API behind FastAPI | Discover current web pages | Compare costs, freshness, citations, Pakistan access and terms before selecting. |
| Advertising/payments | Dedicated advertiser module and approved payment provider | Campaigns, billing, moderation | Directory listings are not a payment merchant agreement or payment integration. |

## Priority 1 — Deep Research: scholarly and trusted data

| # | API / source | Intended Digital Funter use | Access label in directory / considerations | Docs |
|---:|---|---|---|---|
| 1 | arXiv | Discover preprints in physics, mathematics, CS, economics, etc.; metadata and paper links | Listed without auth; confirm usage policy and access method | https://arxiv.org/help/api |
| 2 | CORE | Search/discover open-access research papers | API key listed; check quota and license/terms | https://core.ac.uk/services/api |
| 3 | Open Science Framework (OSF) | Discover research projects, materials, datasets and registrations | OAuth listed; user/project permissions matter | https://developer.osf.io/ |
| 4 | World Bank API | Country indicators, economic and development data; Pakistan comparisons | Listed without auth; useful structured open data | https://api.worldbank.org/ |
| 5 | NASA APIs | Science/space/environment datasets and imagery | Directory lists no auth for NASA entry; individual endpoints may vary | https://api.nasa.gov/ |
| 6 | USGS Earthquake Hazards | Earthquake observations and feeds for factual research | Listed without auth; US-focused datasets | https://earthquake.usgs.gov/fdsnws/event/1/ |
| 7 | GBIF | Biodiversity and species occurrence data | Listed without auth; check attribution and dataset-specific terms | https://www.gbif.org/developer/summary |
| 8 | SHARE | Open research and scholarly activity data | Listed without auth; review endpoint/docs | https://share.osf.io/ |
| 9 | Socrata Open Data | Government/nonprofit datasets and structured data | OAuth listed in directory; individual portals may vary | https://dev.socrata.com/ |
| 10 | Wikidata | Entity facts and structured knowledge for context/cross-reference | OAuth listed in directory; public query service has usage limits | https://www.wikidata.org/wiki/Wikidata:Data_access |

**Research implementation rule:** use these APIs for source discovery/evidence, not as a replacement for reading and evaluating source content. Store provenance for each retrieved item (provider, title, authors, date, URL/DOI, retrieved-at, query, and license/attribution when available). Cite only source material the pipeline actually reviewed; do not fabricate quotations, page numbers, or DOI metadata.

## Priority 2 — search, news and cross-checks

| # | API / source | Intended use | Access / caution | Docs |
|---:|---|---|---|---|
| 11 | GDELT | News discovery, event and media monitoring for broad topics | Check API coverage, query limits and data interpretation | https://www.gdeltproject.org/ |
| 12 | MediaWiki / Wikipedia API | Background lookup and link discovery; secondary context only | Listed without auth; respect request etiquette and licensing | https://www.mediawiki.org/wiki/API:Main_page |
| 13 | GitHub REST API | Search open-source projects, docs, repo activity for technical research | Auth optional for some endpoints; rate limits apply | https://docs.github.com/en/rest |
| 14 | Stack Exchange API | Programming Q&A discovery for technical assistant | API key/quota and attribution requirements apply | https://api.stackexchange.com/ |

## Priority 3 — user-facing utilities (optional modules)

| # | API / source | Intended feature | Access / caution | Docs |
|---:|---|---|---|---|
| 15 | Open-Meteo | Weather assistant / forecast widget | Directory lists no auth; verify commercial-use terms for intended deployment | https://open-meteo.com/en/docs |
| 16 | AQICN / World Air Quality Index | Air-quality lookup | API key listed; check token, quota and attribution terms | https://aqicn.org/api/ |
| 17 | Frankfurter / currency exchange data | Currency conversion utility | Verify provider current terms, source currencies and refresh frequency | https://frankfurter.dev/ |
| 18 | Sunrise and Sunset | Daylight/time facts | Directory lists no auth; confirm current endpoint and usage policy | https://sunrise-sunset.org/api |
| 19 | REST Countries | Country information, flags and basic country data | Directory lists no auth; validate endpoint limits | https://restcountries.com/ |
| 20 | Open Library | Book search and bibliographic discovery | Check request etiquette and availability; not all books have full text | https://openlibrary.org/developers/api |
| 21 | Google Books | Book metadata and discovery | API key/quota and commercial policies may apply | https://developers.google.com/books |
| 22 | Newton | Symbolic math and arithmetic helper | Directory lists no auth; test endpoint stability before product dependency | https://newton.vercel.app/ |
| 23 | Numbers API | Number facts for optional educational feature | Directory has multiple entries; distinguish keyed vs non-keyed service and validate | http://numbersapi.com/ |
| 24 | Nominatim / OpenStreetMap | Geocoding and place names for Pakistan-focused tools | Public Nominatim service has strict usage policy; do not use as high-volume production without suitable hosting/provider | https://nominatim.org/release-docs/latest/api/Overview/ |
| 25 | NASA POWER | Historical/global meteorological and solar datasets; possible agriculture research | Verify attribution, data semantics and scope | https://power.larc.nasa.gov/docs/ |

## Recommended build order

1. **Do not integrate 25 APIs at once.** Start with a provider registry and adapters in FastAPI.
2. First proof-of-concept: arXiv + World Bank + NASA (metadata/data discovery) and one search provider.
3. Add CORE only after API key, quota and cost review.
4. Add source normalization and citation/provenance storage before report generation.
5. Add utility APIs as independent opt-in tools (weather, currency, air quality).
6. Keep API credentials in Vercel/backend environment variables; frontend receives only safe response fields.
7. Add provider timeout, retry with backoff, rate limiting, caching, structured logs and fallback behavior.
8. Check each provider's licensing, attribution, privacy, commercial-use and Pakistan availability before production.

## Backend module design suggestion

- `backend/app/research/providers/`: provider adapters (arxiv, core, worldbank, nasa, gdelt, etc.)
- `backend/app/research/schemas.py`: normalized `ResearchSource` model
- `backend/app/research/registry.py`: enabled providers/config
- `backend/app/research/citations.py`: citation/provenance validation
- `backend/app/utilities/`: weather, currency, air quality and geocoding tools
- `backend/app/config.py`: server-side secrets and provider toggles

## Normalized source record (suggested)

```json
{
  "provider": "arxiv",
  "title": "Paper title",
  "authors": ["Author Name"],
  "published_at": "YYYY-MM-DD",
  "url": "https://...",
  "doi": null,
  "abstract": "Abstract from provider metadata",
  "retrieved_at": "ISO-8601 timestamp",
  "license_or_attribution": "Provider/source terms, if known",
  "query": "Research query used",
  "content_reviewed": false
}
```

`content_reviewed=false` means the source was only discovered from metadata and must not be cited as if its full text had been analyzed.

## Source

- Upstream directory: https://github.com/public-apis/public-apis
- The upstream README is a community-curated index; entries can change and may be inactive or subject to limits.
