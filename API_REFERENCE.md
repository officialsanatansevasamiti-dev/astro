# DG VEDIC ENGINE — REST API v1 Reference

Base URL: `/api/v1`

## Common Query Parameters
- `date`: Local calendar date `YYYY-MM-DD`
- `time`: Local wall-clock time `HH:MM:SS`
- `iso`: Exact UTC ISO-8601 instant (overrides `date` + `time`)
- `lat`: Observer latitude in decimal degrees (`-89.5` to `89.5`, default Ujjain `23.1765`)
- `lon`: Observer longitude in decimal degrees (`-180` to `180`, default Ujjain `75.7885`)
- `tz`: IANA timezone identifier (default `Asia/Kolkata`)
- `locationId`: Optional India Geo DB ID (e.g. `in-up-varanasi`, `in-dl-newdelhi`)
- `ayanamsha`: `LAHIRI` | `TRUE_CHITRA` | `KRISHNAMURTI` | `RAMAN` | `FAGAN_BRADLEY` | `SURYA_SIDDHANTA`
- `profile`: `DRIK_NORTH_PURNIMANTA` | `DRIK_SOUTH_AMANTA` | `SURYA_SIDDHANTA_TRADITIONAL`
- `convention`: `PROPORTIONAL_DINAMANA` | `FIXED_TRADITIONAL`
- `nodeMode`: `TRUE_NODE` | `MEAN_NODE`

## Endpoints
- `GET /api/v1/health` — Engine status & loaded modules
- `GET /api/v1/time/current-status` — Real-time complete moment snapshot
- `GET /api/v1/time/status-at` — Complete moment snapshot for any date/time/coordinates
- `GET /api/v1/time/next-transitions` — Chronological upcoming transitions
- `GET /api/v1/panchang/daily` — Full daily Panchang with all chronological transitions
- `GET /api/v1/panchang/monthly?year=2026&month=12` — Full monthly Panchang matrix
- `GET /api/v1/panchang/yearly?year=2026` — Yearly Sankrantis, Purnimas, Amavasyas, Ekadashis & Festivals
- `GET /api/v1/tithi` | `/nakshatra` | `/pada` | `/yoga` | `/karana`
- `GET /api/v1/choghadiya` — Dynamic 8 Day + 8 Night Choghadiya with Ghati-Pala spans
- `GET /api/v1/hora` — Dynamic 24 Planetary Horas (12 Day + 12 Night) with guidance & Ghati-Pala spans
- `GET /api/v1/do-ghati-muhurta` — 30 Classical Do-Ghati Muhurtas grouped by Prahara with Ghati-Pala spans
- `GET /api/v1/rahu-kaal/weekly` — 7-day rolling Rahu Kaal schedule (Clock + Ghati-Pala)
- `GET /api/v1/panchak/monthly?year=2026&month=12` — Monthly Panchak intervals (Clock + Ghati-Pala)
- `GET /api/v1/bhadra/monthly?year=2026&month=12` — Monthly Bhadra (Vishti Karana) intervals & Loka (Clock + Ghati-Pala)
- `GET /api/v1/lagna` — Active Lagna, Sunrise Lagna (`सूर्योदय लग्न`), and 24h non-uniform Sidereal Lagna intervals
- `GET /api/v1/muhurta` — Auspicious & Inauspicious Muhurtas by selected tradition profile
- `GET /api/v1/ghati-pala` & `POST /api/v1/ghati-pala/convert` — Bidirectional Ghati-Pala conversion
- `GET /api/v1/sun` & `GET /api/v1/moon` — Solar & Lunar astronomical events
- `GET /api/v1/graha/positions` & `GET /api/v1/planetary-events` — 9 Graha ephemeris, combustion, war, rise/set
- `GET /api/v1/rashi` — 12 Rashis & current placements
- `GET /api/v1/tara-bala?janmaNakshatra=1` & `GET /api/v1/chandra-bala?janmaRashi=1`
- `GET /api/v1/tara-chandra-lists` — Today & Next auspicious Janma Nakshatras (Tarabala) and Rashis (Chandrabala)
- `GET /api/v1/calendar` & `GET /api/v1/special-yogas`
- `GET /api/v1/locations?q=...&state=...&type=...` & `POST /api/v1/locations/validate`
- `GET /api/v1/rules` & `GET /api/v1/profiles`
- `GET /api/v1/logs` & `GET|POST /api/v1/keys`
