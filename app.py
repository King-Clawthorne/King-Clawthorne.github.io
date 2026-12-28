from pathlib import Path

import click
from flask import Flask, abort, render_template, send_from_directory

app = Flask(__name__, static_folder=None)
app.jinja_env.keep_trailing_newline = True
ROOT = Path(app.root_path)
PUBLIC_FILES = {
    "favicon.svg",
    "style.css",
    "photography.css",
    "photography.js",
    "Portfolio.pdf",
    "Cohen-Brunner-Thomas-CV.pdf",
}


@app.get("/")
@app.get("/index.html")
def index():
    return render_template("index.html")


@app.get("/photography.html")
def photography():
    return render_template("photography.html")


@app.get("/<filename>")
def public_file(filename):
    if filename not in PUBLIC_FILES:
        abort(404)
    return send_from_directory(ROOT, filename)


@app.get("/assets/<path:filename>")
def asset(filename):
    # The camera originals in this directory stay private during local previews.
    if not filename.endswith(".webp"):
        abort(404)
    return send_from_directory(ROOT / "assets", filename)


@app.cli.command("build")
@click.option("--check", is_flag=True, help="Fail if the exported HTML is out of date.")
def build(check):
    """Render the public pages for the current GitHub Pages branch."""
    client = app.test_client()
    pages = {}
    for name in ("index.html", "photography.html"):
        response = client.get(f"/{name}")
        if response.status_code != 200:
            raise click.ClickException(f"Failed to render {name}")
        pages[ROOT / name] = response.data

    for path, html in pages.items():
        if check:
            if not path.is_file() or path.read_bytes() != html:
                raise click.ClickException(f"Run 'flask build' to update {path.name}")
        else:
            path.write_bytes(html)
        click.echo(path.name)


if __name__ == "__main__":
    app.run()
