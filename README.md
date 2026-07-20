# KaktusDoesMusic — Portfolio Site

A static portfolio site for a game/mod/app/film musician, built for GitHub Pages,
with a built-in admin panel that lets the musician add or edit content
themselves — no server, no database.

## Structure

```
index.html              the public site
admin.html               the content admin panel (keep the URL private, not linked from nav)
assets/css/style.css     shared design system (site + admin)
assets/css/admin.css     admin-only styles
assets/js/main.js        renders index.html from data/*.json
assets/js/github-cms.js  tiny GitHub Contents API client used by the admin panel
assets/js/admin.js       admin panel logic
data/site.json           brand name, tagline, contact links, Ko-fi link
data/works.json          all portfolio entries, grouped by category
assets/img/uploads/      images uploaded through the admin panel land here
```

## How content editing works

There's no backend. `admin.html` uses the **GitHub REST API** directly from
the browser to read and commit `data/site.json` and `data/works.json` (and to
upload images into `assets/img/uploads/`). Every save in the admin panel is a
real git commit to the repository. GitHub Pages then rebuilds automatically.

## 1. Publish the site with GitHub Pages

1. Push this folder to a GitHub repository.
2. In the repo, go to **Settings → Pages**.
3. Under "Build and deployment", set **Source: Deploy from a branch**, pick
   the branch (e.g. `main`) and folder `/ (root)`.
4. Save — the site will be live at `https://<username>.github.io/<repo>/`
   within a minute or two.

## 2. Set up the admin panel

The admin panel needs a **personal access token (PAT)** so it can commit to
the repo on the musician's behalf.

1. Go to **github.com → Settings → Developer settings → Personal access
   tokens → Fine-grained tokens → Generate new token**.
2. Set **Resource owner** to your account, and **Repository access** to
   "Only select repositories" → choose this repo.
3. Under **Permissions → Repository permissions**, set **Contents** to
   **Read and write**. Leave everything else as "No access".
4. Set an expiration you're comfortable with (you can always generate a new
   one later).
5. Generate the token and copy it (it's only shown once).
6. Open `https://<username>.github.io/<repo>/admin.html`, fill in:
   - **Repo owner**: your GitHub username
   - **Repo name**: the repository name
   - **Branch**: usually `main`
   - **Personal access token**: the token from step 5
7. Optionally check "Remember token on this device" to avoid re-entering it
   every visit (only do this on a personal computer).
8. Click **Connect**.

From there you can edit the site name/tagline/contact links/Ko-fi link under
**Site Info**, and add, edit or delete entries under **Video Games / Film /
Mods / Apps**. Each save publishes immediately — changes appear on the live
site within a minute as GitHub Pages rebuilds.

### Security notes

- The token is stored only in the browser (`localStorage`/`sessionStorage`),
  never sent anywhere except GitHub's API.
- Because it's a fine-grained token scoped to Contents on a single repo, even
  if it leaked it could only edit files in this repository — not delete the
  repo, change settings, or touch other repos.
- `admin.html` isn't linked from the public site; treat its URL as
  semi-private.

## Customizing the demo content

`data/works.json` ships with one or two placeholder entries per category so
the page layout is never empty. Replace or delete them from the admin panel
once real projects are ready. `data/site.json` ships with placeholder contact
links (email, Ko-fi, socials) — fill those in the same way.

## Local preview

No build step is required. Serve the folder with any static file server, e.g.:

```
python -m http.server 8080
```

then open `http://localhost:8080/index.html`.
