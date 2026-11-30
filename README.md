# Bowerbird project page

Project page for *Bowerbird: Evolving and Internalizing Behavioral Strategies for Long-Horizon Visual Coding*.

Served at https://bowerbird-2026.github.io/ (repository `Bowerbird-2026/Bowerbird-2026.github.io`).

## Layout

```
./
├── index.html          # the page
├── images/             # figures exported from the paper
└── static/
    ├── css/style.css
    ├── js/main.js      # scroll effects, score chart, figure zoom, BibTeX copy
    └── images/         # logo and the Bowerbird mascot (SVG)
```

## Deploy

The repository root is the site: push to `main` and GitHub Pages serves it (Settings → Pages → Deploy from branch `main`, folder `/`).
The page is static and needs no build step. It also opens directly from disk.

## Update

- Paper: arXiv 2611.37943 (the "Paper" button opens the PDF, "arXiv" the abstract page; the BibTeX cites the same identifier).
- The score chart is drawn from the table in `index.html`, so editing the table updates the chart.
