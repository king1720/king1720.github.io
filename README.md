# shmouses.github.io

Personal site of Shayan Mousavi: AI engineering for scientific discovery, agentic systems, and writing on what AI results actually measure.

Plain HTML, one stylesheet, one small script. No build step; GitHub Pages serves the files as they are.

## Structure

```
index.html                         home
work/index.html                    systems and repositories, grouped by theme
writing/index.html                 article index
writing/<slug>/index.html          one folder per article
about/index.html                   bio and career
404.html                           not-found page
assets/site.css                    the only stylesheet (tokens at the top)
assets/site.js                     header state, mobile menu, the spectrum instrument
assets/favicon.svg                 mark
sitemap.xml, robots.txt
.nojekyll                          serve files as-is, skip Jekyll
```

## Adding an article

1. `mkdir writing/your-slug` and copy `writing/openai-protein-design/index.html` into it.
2. Change the title, description, canonical URL, JSON-LD and date in `<head>`.
3. Write the body inside `<article class="prose">`. `.readout` is available for a grid of key numbers.
4. Add a `.post` block to `writing/index.html`, replace the `.feature` card on the home page, and add the URL to `sitemap.xml`.

## Local preview

Any static server from the repo root, for example:

```bash
npx serve .
```

## Design notes

Dark, blue-hued ground (`#080c14`) with two signal colours that mean something:
cyan is recovered signal, amber is raw measurement. Instrument Sans for interface
and headings, Source Serif 4 for long-form reading, JetBrains Mono only for the
spectrum's axis numbers.

The home page opens on one interactive moment: a measured energy-loss spectrum
that deconvolves itself into sharp peaks, with Measured / Recovered / Both views
and a hover readout. It is a reference to the PhD work (spectral deconvolution)
and the lens the writing uses. Everything else on the site stays quiet: no
scroll-triggered fades, one hero entrance, hover states that answer the pointer.
Reduced-motion users get the final state with no animation.
