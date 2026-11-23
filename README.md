# SN Ia physical population catalogue website

Private working preview accompanying *A physical population model for Type Ia supernovae with learned spectral evolution* (Sarin, Grayling & Kelsey).

## Local preview

Run from this directory:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Then open http://127.0.0.1:8765/ . Serve only this directory, never the parent research repository. The pages load one supernova at a time and use no third-party scripts or external services.

## Contents

Static HTML, CSS, and JavaScript; compact per-event JSON summaries; downloadable CSP and ZTF summary CSVs; fitted multi-band light curves, bolometric + learned-SED plots, extra host-galaxy diagnostic figures, and manuscript figures. Raw posterior chains are not included.
