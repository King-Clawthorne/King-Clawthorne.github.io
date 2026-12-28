# Cohen Brunner Thomas - Graphics programming portfolio

My portfolio covers a sampling optimisation for Blender Cycles, my Vulkanic atmospheric renderer and two games I worked on, The Bodyguard and Earthward.

The [photography gallery](photography.html) has its own page. Both pages share a Flask layout and navigation in [templates/base.html](templates/base.html).

## Preview locally

Use pip 25.1 or newer to install the development dependencies from [pyproject.toml](pyproject.toml). Run these commands from the repository root and open [localhost](http://127.0.0.1:5000/).

```sh
python -m pip install --group dev
python -m flask run --debug
```

Edit [the portfolio](templates/index.html) or [the gallery](templates/photography.html) in `templates/`. The CSS, JavaScript, PDFs and WebP images are shared by Flask and GitHub Pages. Keep the original camera JPEGs out of Git.

## Export for GitHub Pages

GitHub Pages serves the root of `main`. After editing the templates, regenerate both HTML files and commit them with the source changes.

```sh
python -m flask build
python -m flask build --check
```

The check fails if the exported pages are missing or out of date. You can open [index.html](index.html) directly to preview the exported site without running Flask.

## Licence

The [MIT License](LICENSE) covers the site's HTML markup, CSS and JavaScript. It excludes the portfolio prose, branding, images and PDFs. Linked projects have their own terms.
