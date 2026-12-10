# Vivien E. Abara — Personal Portfolio

Plain HTML/CSS/JS site. No build tools or frameworks required.

## Preview locally
Open `index.html` directly in a browser, or serve the folder:
```
python3 -m http.server 8000
```
then visit `http://localhost:8000`.

## Deploy to GitHub Pages
1. Push `index.html`, `styles.css`, `script.js`, and an `images/` folder to a GitHub repo.
2. In the repo: Settings → Pages → Source → select the branch (e.g. `main`) and root folder.
3. GitHub will publish at `https://<username>.github.io/<repo>/`.

## Images
Create an `images/` folder and add files matching the names referenced as placeholders
in `index.html` (e.g. `images/hero-portrait.jpg`, `images/about.jpg`, `images/work-girl-child-day.jpg`,
etc.). Each placeholder in the page shows the expected filename and recommended dimensions —
swap the `<div class="img-placeholder">...</div>` block for a plain `<img>` tag with the
same wrapping class once a photo is ready, e.g.:
```html
<div class="hero-image-wrap">
  <img src="images/hero-portrait.jpg" alt="Vivien E. Abara, professional portrait" class="ratio-portrait">
</div>
```

## Content still needed from the client
See the "What's left" list below — these items are marked inline in `index.html` as
either HTML comments or visible placeholder text, so they're easy to find and replace.
