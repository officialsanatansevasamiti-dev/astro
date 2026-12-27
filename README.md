# DG VEDIC ENGINE

**Independent Vedic Astronomy, Panchang & Complete Time Calculation System**  
Developed by **DG Developers**

DG Vedic Engine is an independent, mathematically implemented astronomical and Vedic Panchang computation platform built from the ground up without wrapping any third-party astrology or Panchang API.

## Architecture Overview

1. **Independent Mathematical Foundation (`src/engine/math/`)**
   - `julian.ts`: Julian Day (`JD`), Modified Julian Day (`MJD`), Julian Centuries (`T`), and inverse calendar conversions (Meeus Ch. 7).
   - `timeScales.ts`: `UTC ↔ TAI ↔ TT` (`ΔT` Espenak-Meeus + IERS calibration) and IANA timezone wall-clock resolution.
   - `earthRotation.ts`: 63-term IAU 1980 Nutation ($\Delta\psi, \Delta\varepsilon$), Laskar Mean/True Obliquity ($\varepsilon$), `GMST`, `GAST`, and `LAST`.
   - `solar.ts`: Solar apparent longitude, latitude, radius vector, aberration, and angular velocity ($\pm 0.001^\circ$).
   - `lunar.ts`: 60-term ELP-2000/82 truncated lunar ephemeris (longitude, latitude, distance, parallax, phase, illumination, Mean & True Ascending Nodes).
   - `planets.ts`: Standish JPL Keplerian orbital elements + Newton-Raphson Kepler solver ($10^{-12}$ rad), light-time correction, J2000-to-date precession, Jupiter/Saturn Great Inequality terms, angular velocity, and retrograde detection.
   - `coordinates.ts`: Ecliptic $\leftrightarrow$ Equatorial $\leftrightarrow$ Horizontal transforms, Bennett atmospheric refraction, and spherical separation.
   - `riseSet.ts`: Direct horizon-crossing solver for Sunrise, Sunset, Civil/Nautical/Astronomical Twilights, Moonrise, Moonset, Lunar Transit, and Planetary Rise/Set (including polar/no-event edge cases).
   - `rootFinding.ts`: Hybrid Brent-Dekker root finder for exact transition boundaries.

2. **Vedic Astronomical & Panchang Modules (`src/engine/vedic/`, `src/engine/panchang/`, `src/engine/time/`, `src/engine/muhurta/`)**
   - Configurable Ayanamsha profiles (`LAHIRI`, `TRUE_CHITRA`, `KRISHNAMURTI`, `RAMAN`, `FAGAN_BRADLEY`, `SURYA_SIDDHANTA`).
   - 9 Grahas (Surya through Ketu) with Rashi, Nakshatra, Pada, Retrograde/Stationary detection, Combustion (*Asta*), Heliacal state (*Drishya/Adrishya*), Planetary War (*Graha Yuddha*), and next Ingress timestamps.
   - Complete 5-part Panchang: 30 Tithis, Sunrise-based Vaar, 27 Nakshatras, 108 Padas, 27 Nitya Yogas, 11 Karanas (including *Vishti/Bhadra* and *Vasati*).
   - Bidirectional **Ghati-Pala-Vipala** time engine supporting both **Fixed 24-minute Ghati** and **Proportional 30-Ghati Dinamana/Ratrimana** conventions.
   - Dynamic Day & Night **Choghadiya**, true astronomical non-uniform **Sidereal Lagna**, and profile-configurable **Muhurta** engine (Abhijit, Brahma, Godhuli, Vijay, Nishita, Pradosh, Amrit Kaal, Rahu Kaal, Yamaganda, Gulika, Dur Muhurta, Varjyam, Bhadra, Kulika, Kantaka, Yama Ghantaka, Ardha Prahara).
   - Complete Calendar System (Amanta, Purnimanta, Adhika/Kshaya Masa, Samvatsara, Ayana, Ritu, Sankranti, Vrat/Festival rules) and Special Yogas (Tara Bala, Chandra Bala, Disha Shula, Panchak, Sarvartha Siddhi, Amrit Siddhi, Ravi, Guru Pushya, Ravi Pushya, Tripushkara, Dwipushkara).

3. **Geographical & Traditional Rule Databases (`src/engine/data/`)**
   - India Geographical Database covering all **28 States and 8 Union Territories** with district, subdistrict/tehsil, city, town, and village coordinates, elevation, timezone, and validation utilities.
   - Versioned Traditional Rule Database documenting classical citations and explicit formulas.

## Quick Start

```bash
npm install
npm test        # Run automated astronomical & Panchang verification tests
npm run dev     # Start full-stack Express + Vite server on port 3000
```

## Production Build & Docker

```bash
npm run build   # Builds dist/ client bundle & server.js
npm start       # Runs production server on port 3000
```

See `API_REFERENCE.md` for complete `/api/v1/*` documentation.
