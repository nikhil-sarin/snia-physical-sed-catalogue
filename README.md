# SN Ia physical population catalogue website

Companion catalogue accompanying *A physical population model for Type Ia supernovae: implications for standardisation* (Sarin, Grayling & Kelsey, 2026).

Live site: https://nikhil-sarin.github.io/snia-physical-sed-catalogue/

## Local preview

Run from this directory:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Then open http://127.0.0.1:8765/ . Serve only this directory, never the parent research repository. The pages load one supernova at a time and use cookieless Cloudflare Web Analytics for aggregate page-view counts.

## Contents

Static HTML, CSS, and JavaScript; compact per-event JSON summaries; downloadable CSP and ZTF summary CSVs; fitted multi-band light curves, bolometric + learned-SED plots, and extra host-galaxy diagnostic figures. Raw posterior chains are not included.
