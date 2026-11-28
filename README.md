# shmouses.github.io

Personal site of Shayan Mousavi, PhD: AI agents and machine learning for drug and materials discovery, open-source harnesses, and writing.

Plain HTML, one stylesheet, one small script. No build step; GitHub Pages serves the files as they are.

## Structure

```
index.html                         home: hero and discovery loop, focus, selected work,
                                   open source, writing, publications and career, contact
open-source/index.html             repositories grouped by theme, harnesses first
writing/index.html                 article index
writing/<slug>/index.html          one folder per article
about/index.html                   full bio, career, honours, publications
work/index.html                    redirect to /open-source/ (old URL)
404.html                           not-found page
assets/site.css                    the only stylesheet (tokens at the top)
assets/site.js                     header state and mobile menu
assets/favicon.svg                 mark
sitemap.xml, robots.txt
```

## Adding a harness or repository

Copy an `<a class="repo">` card in `open-source/index.html` into the right group.
For a new harness, also consider making it the `.repo.featured` card on the home page.

## Adding an article

1. `mkdir writing/your-slug` and copy `writing/openai-protein-design/index.html` into it.
2. Change the title, description, canonical URL, JSON-LD and date in `<head>`.
3. Write the body inside `<article class="prose">`. `.readout` is available for a grid of key numbers.
4. Add a `.post` block to `writing/index.html` and to the home page Writing section, and add the URL to `sitemap.xml`.
5. Post it on LinkedIn with a link back to the article.

## Local preview

Any static server from the repo root, for example `npx serve .`

## Design notes

Cool lab-paper ground (`#f5f7f4`) with green-black ink. Two accents that carry meaning:
emerald for life sciences and the primary action, cobalt for materials and compute.
Newsreader for headings, IBM Plex Sans for interface and body.

The hero figure is the design, make, test, learn loop with an AI agent at the centre and a
scientist approving each step: the kind of system the site is about. Motion is limited to one
hero entrance and the pulse running round the loop; reduced-motion users get neither.
