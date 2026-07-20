(function () {
  "use strict";

  const SITE_PATH = "data/site.json";
  const WORKS_PATH = "data/works.json";
  const CONFIG_KEY = "kaktus_admin_cfg";

  const CATEGORIES = [
    { key: "videogames", label: "Video Games" },
    { key: "film", label: "Film" },
    { key: "mods", label: "Mods" },
    { key: "apps", label: "Apps" },
  ];

  let cms = null;
  let siteState = { data: null, sha: null };
  let worksState = { data: null, sha: null };
  let editing = {}; // category -> id currently being edited, or null

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function setStatus(node, msg, kind) {
    node.textContent = msg;
    node.className = "status-msg" + (kind ? " " + kind : "");
  }

  function slugify(str) {
    return (str || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 40);
  }

  function loadStoredConfig() {
    try {
      const raw = localStorage.getItem(CONFIG_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveStoredConfig({ owner, repo, branch, token, remember }) {
    localStorage.setItem(CONFIG_KEY, JSON.stringify({ owner, repo, branch, remember }));
    if (remember) {
      sessionStorage.removeItem("kaktus_admin_token");
      localStorage.setItem("kaktus_admin_token", token);
    } else {
      localStorage.removeItem("kaktus_admin_token");
      sessionStorage.setItem("kaktus_admin_token", token);
    }
  }

  function loadStoredToken() {
    return localStorage.getItem("kaktus_admin_token") || sessionStorage.getItem("kaktus_admin_token") || "";
  }

  // ---------- Connection ----------

  async function connect(showStatus) {
    const owner = $("#cfg-owner").value.trim();
    const repo = $("#cfg-repo").value.trim();
    const branch = $("#cfg-branch").value.trim() || "main";
    const token = $("#cfg-token").value.trim();
    const remember = $("#cfg-remember").checked;
    const statusNode = $("#connect-status");

    if (!owner || !repo || !token) {
      setStatus(statusNode, "Please fill in owner, repo and token.", "err");
      return;
    }

    setStatus(statusNode, "Connecting…", "pending");
    cms = new GitHubCMS({ owner, repo, branch, token });

    try {
      await cms.verify();
      saveStoredConfig({ owner, repo, branch, token, remember });

      const [site, works] = await Promise.all([cms.getJSON(SITE_PATH), cms.getJSON(WORKS_PATH)]);
      siteState = site;
      worksState = works;

      renderSiteForm();
      CATEGORIES.forEach((c) => renderCategoryList(c.key));

      $("#cms-app").classList.remove("hidden");
      $("#disconnected-notice").classList.add("hidden");
      setStatus(statusNode, "Connected ✓", "ok");
    } catch (err) {
      console.error(err);
      cms = null;
      setStatus(statusNode, err.message || "Connection failed.", "err");
    }
  }

  // ---------- Tabs ----------

  function initTabs() {
    $$(".tabs button").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$(".tabs button").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const tab = btn.dataset.tab;
        $$(".tab-panel").forEach((p) => p.classList.add("hidden"));
        $(`.tab-panel[data-tab-panel="${tab}"]`).classList.remove("hidden");
      });
    });
  }

  // ---------- Site info ----------

  function addSocialRow(label, url) {
    const tpl = $("#social-row-template");
    const node = tpl.content.firstElementChild.cloneNode(true);
    node.querySelector(".social-label").value = label || "";
    node.querySelector(".social-url").value = url || "";
    node.querySelector(".remove-social-btn").addEventListener("click", () => node.remove());
    $("#socials-list").appendChild(node);
  }

  function renderSiteForm() {
    const data = siteState.data;
    $("#site-name").value = data.brand?.name || "";
    $("#site-tagline").value = data.brand?.tagline || "";
    $("#site-email").value = data.contact?.email || "";
    $("#site-kofi").value = data.contact?.kofi || "";
    $("#socials-list").innerHTML = "";
    (data.contact?.socials || []).forEach((s) => addSocialRow(s.label, s.url));
  }

  async function saveSiteInfo() {
    const statusNode = $("#site-status");
    setStatus(statusNode, "Saving…", "pending");
    try {
      const socials = $$(".social-row").map((row) => ({
        label: row.querySelector(".social-label").value.trim(),
        url: row.querySelector(".social-url").value.trim(),
      })).filter((s) => s.label && s.url);

      const newData = {
        brand: {
          name: $("#site-name").value.trim(),
          tagline: $("#site-tagline").value.trim(),
        },
        contact: {
          email: $("#site-email").value.trim(),
          kofi: $("#site-kofi").value.trim(),
          socials,
        },
      };

      const fresh = await cms.getJSON(SITE_PATH);
      const result = await cms.putJSON(SITE_PATH, newData, fresh.sha, "Update site info via admin panel");
      siteState = { data: newData, sha: result.content.sha };
      setStatus(statusNode, "Saved ✓", "ok");
    } catch (err) {
      console.error(err);
      setStatus(statusNode, err.message || "Save failed.", "err");
    }
  }

  // ---------- Category panels ----------

  function buildCategoryPanels() {
    const tpl = $("#category-panel-template");
    CATEGORIES.forEach((cat) => {
      const node = tpl.content.firstElementChild.cloneNode(true);
      node.dataset.tabPanel = cat.key;
      node.querySelector(".cat-heading").textContent = cat.label;
      node.querySelector(".add-entry-heading").textContent = `Add / edit entry — ${cat.label}`;
      $("#cms-app").appendChild(node);

      node.querySelector(".save-entry-btn").addEventListener("click", () => saveEntry(cat.key));
      node.querySelector(".clear-entry-btn").addEventListener("click", () => clearEntryForm(cat.key));
    });
  }

  function categoryPanel(key) {
    return $(`.tab-panel[data-tab-panel="${key}"]`);
  }

  function renderCategoryList(key) {
    const panel = categoryPanel(key);
    const list = panel.querySelector(".entry-list");
    list.innerHTML = "";
    const entries = worksState.data[key] || [];
    if (entries.length === 0) {
      list.appendChild(Object.assign(document.createElement("p"), { className: "work-empty", textContent: "No entries yet." }));
      return;
    }
    entries.forEach((entry) => {
      const row = document.createElement("div");
      row.className = "entry-row";
      row.innerHTML = `
        <img src="${entry.image || "assets/img/placeholder-thumb.svg"}" alt="">
        <span class="entry-row__title">${entry.title || "Untitled"}</span>
        <div class="entry-row__actions">
          <button class="btn btn--ghost btn--small" data-action="edit">Edit</button>
          <button class="btn btn--danger btn--small" data-action="delete">Delete</button>
        </div>
      `;
      row.querySelector('[data-action="edit"]').addEventListener("click", () => fillEntryForm(key, entry));
      row.querySelector('[data-action="delete"]').addEventListener("click", () => deleteEntry(key, entry.id));
      list.appendChild(row);
    });
  }

  function fillEntryForm(key, entry) {
    const panel = categoryPanel(key);
    editing[key] = entry.id;
    panel.querySelector(".entry-id").value = entry.id;
    panel.querySelector(".entry-title").value = entry.title || "";
    panel.querySelector(".entry-subtitle").value = entry.subtitle || "";
    panel.querySelector(".entry-description").value = entry.description || "";
    panel.querySelector(".entry-link").value = entry.link || "";
    panel.querySelector(".entry-embed").value = entry.embed || "";
    panel.querySelector(".entry-image").value = entry.image || "";
    panel.querySelector(".entry-image-file").value = "";
  }

  function clearEntryForm(key) {
    const panel = categoryPanel(key);
    editing[key] = null;
    panel.querySelector(".entry-id").value = "";
    panel.querySelector(".entry-title").value = "";
    panel.querySelector(".entry-subtitle").value = "";
    panel.querySelector(".entry-description").value = "";
    panel.querySelector(".entry-link").value = "";
    panel.querySelector(".entry-embed").value = "";
    panel.querySelector(".entry-image").value = "";
    panel.querySelector(".entry-image-file").value = "";
    setStatus(panel.querySelector(".entry-status"), "", "");
  }

  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function saveEntry(key) {
    const panel = categoryPanel(key);
    const statusNode = panel.querySelector(".entry-status");
    setStatus(statusNode, "Saving…", "pending");

    try {
      const title = panel.querySelector(".entry-title").value.trim();
      if (!title) {
        setStatus(statusNode, "Title is required.", "err");
        return;
      }

      let image = panel.querySelector(".entry-image").value.trim();
      const file = panel.querySelector(".entry-image-file").files[0];
      if (file) {
        setStatus(statusNode, "Uploading image…", "pending");
        const base64 = await fileToBase64(file);
        const safeName = `${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, ""))}${file.name.match(/\.[^.]+$/)?.[0] || ""}`;
        const path = `assets/img/uploads/${safeName}`;
        await cms.putBinary(path, base64, `Upload image for "${title}"`);
        image = path;
      }

      const id = panel.querySelector(".entry-id").value || `${key}-${slugify(title)}-${Date.now()}`;
      const entry = {
        id,
        title,
        subtitle: panel.querySelector(".entry-subtitle").value.trim(),
        description: panel.querySelector(".entry-description").value.trim(),
        image,
        link: panel.querySelector(".entry-link").value.trim(),
        embed: panel.querySelector(".entry-embed").value.trim(),
      };

      setStatus(statusNode, "Publishing…", "pending");
      const fresh = await cms.getJSON(WORKS_PATH);
      const list = fresh.data[key] || [];
      const idx = list.findIndex((e) => e.id === id);
      if (idx >= 0) list[idx] = entry;
      else list.push(entry);
      fresh.data[key] = list;

      const result = await cms.putJSON(WORKS_PATH, fresh.data, fresh.sha, `${idx >= 0 ? "Update" : "Add"} ${key} entry: ${title}`);
      worksState = { data: fresh.data, sha: result.content.sha };

      renderCategoryList(key);
      clearEntryForm(key);
      setStatus(statusNode, "Published ✓", "ok");
    } catch (err) {
      console.error(err);
      setStatus(statusNode, err.message || "Save failed.", "err");
    }
  }

  async function deleteEntry(key, id) {
    if (!confirm("Delete this entry? This publishes immediately.")) return;
    const panel = categoryPanel(key);
    const statusNode = panel.querySelector(".entry-status");
    setStatus(statusNode, "Deleting…", "pending");
    try {
      const fresh = await cms.getJSON(WORKS_PATH);
      fresh.data[key] = (fresh.data[key] || []).filter((e) => e.id !== id);
      const result = await cms.putJSON(WORKS_PATH, fresh.data, fresh.sha, `Delete ${key} entry ${id}`);
      worksState = { data: fresh.data, sha: result.content.sha };
      renderCategoryList(key);
      setStatus(statusNode, "Deleted ✓", "ok");
    } catch (err) {
      console.error(err);
      setStatus(statusNode, err.message || "Delete failed.", "err");
    }
  }

  // ---------- Init ----------

  function prefillConnectForm() {
    const cfg = loadStoredConfig();
    if (cfg) {
      $("#cfg-owner").value = cfg.owner || "";
      $("#cfg-repo").value = cfg.repo || "";
      $("#cfg-branch").value = cfg.branch || "main";
      $("#cfg-remember").checked = !!cfg.remember;
    }
    const token = loadStoredToken();
    if (token) $("#cfg-token").value = token;
  }

  document.addEventListener("DOMContentLoaded", () => {
    buildCategoryPanels();
    initTabs();
    prefillConnectForm();

    $("#connect-btn").addEventListener("click", () => connect());
    $("#add-social-btn").addEventListener("click", () => addSocialRow("", ""));
    $("#save-site-btn").addEventListener("click", saveSiteInfo);

    if ($("#cfg-owner").value && $("#cfg-repo").value && $("#cfg-token").value) {
      connect();
    }
  });
})();
