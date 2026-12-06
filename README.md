# Annex 1: GMP Sterile Facility Inspector (3D Web Game)

A Roblox-style 3D browser game built with Three.js for training and testing GMP auditors on **PIC/S Annex 1 (2022 revision)** and **US FDA 21 CFR 211 / 2004 Aseptic Processing Guidance** overlaps.

## Features
- **5 Interconnected Cleanroom Zones** separated by interactive sliding airlock doors (`E` key) and wall collisions:
  1. **Zone 1:** QA War Room & Vault (CCS Binder, CAPA Board, SCADA Data Integrity Terminal)
  2. **Zone 2:** Gowning Airlock (Interactive Magnehelic ΔP Gauge reading `6 Pa`, Interlock Override & Step-Over Bench)
  3. **Zone 3:** Grade B Utility & Autoclave Corridor (Grade B Floor Drain, WFI & Nitrogen Skid, Moist-Heat Autoclave)
  4. **Zone 4:** Grade A/B Aseptic Filling Suite (First-Air Operator Violation, Airflow Smoke Study Wand `[F]`, APS Media Fill Station, Sterilising Filter PUPSIT Skid, Lyophiliser & Capping)
  5. **Zone 5:** QC Microbiology & Sterility Isolator Lab (Sterility Isolator Glove/VHP Check, EM Particle Tubing & Sterility Sampling Bench)
- **Downloadable Official Audit Report:** Press `TAB` at any time to review your scorecard and download a formatted HTML/Print-PDF inspection report or raw JSON audit log.

## Deploying to GitHub Pages
1. Upload `index.html`, `style.css`, and `game.js` to the root of a public GitHub repository.
2. Go to **Settings → Pages**, select the `main` branch and `/ (root)` folder, and click **Save**.
3. Open your live GitHub Pages URL in any desktop browser.
