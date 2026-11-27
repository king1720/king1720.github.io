# shmouses.github.io

Personal site — writing on agentic AI systems, applied generative AI, and AI for scientific discovery.

Plain HTML and CSS, no build step. GitHub Pages serves it directly.

## Structure

```
index.html              home
writing/index.html      article index
writing/<slug>/         one folder per article
work/index.html         projects
about/index.html        bio
assets/style.css        the only stylesheet
.nojekyll               serve files as-is, skip Jekyll
```

## Adding an article

1. `mkdir writing/your-slug`
2. Copy an existing article's `index.html` as a starting point.
3. Write the body inside `<article class="prose">`.
4. Add an `.entry` block to `writing/index.html` and to the home page list.

## Local preview

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Design notes

Built around instrumentation. A cool paper rather than warm cream, an ink that
keeps a blue hue, and a cobalt that appears only where a signal does. Archivo
for headings and interface, Source Serif 4 for reading.

The home page opens on one dark banded panel — a readout screen, with the
spectrum trace drawing itself once on load. Everything below returns to paper.
That panel is the only loud element on the site; inner pages stay quiet so the
writing carries them.

Three reusable blocks, all built from the same 1px-gap grid on a rule-coloured
background: `.proof` (four claims with evidence, home page), `.readout` (the
numbers an article turns on), and `.practice` (label-and-description rows).
Reuse these rather than inventing new ones.

Dark mode follows the system setting.
