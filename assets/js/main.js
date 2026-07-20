(function () {
  "use strict";

  const ICONS = {
    mail: '<svg viewBox="0 0 24 24"><path d="M2 4h20v16H2V4zm2 2v.01L12 13l8-6.99V6H4zm0 3.24V18h16V9.24l-8 6.99-8-6.99z"/></svg>',
    link: '<svg viewBox="0 0 24 24"><path d="M10.6 13.4a1 1 0 0 1 0-1.4l3-3a1 1 0 1 1 1.4 1.4l-3 3a1 1 0 0 1-1.4 0zm-4.2 4.2 2.1-2.1a1 1 0 1 0-1.4-1.4l-2.1 2.1a3 3 0 1 1-4.2-4.2l2.1-2.1a1 1 0 1 0-1.4-1.4l-2.1 2.1a5 5 0 1 0 7 7zm11.2-11.2-2.1 2.1a1 1 0 1 0 1.4 1.4l2.1-2.1a3 3 0 1 1 4.2 4.2l-2.1 2.1a1 1 0 1 0 1.4 1.4l2.1-2.1a5 5 0 1 0-7-7z"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24"><path d="M22 12s0-3.2-.4-4.7a2.9 2.9 0 0 0-2-2C17.9 5 12 5 12 5s-5.9 0-7.6.3a2.9 2.9 0 0 0-2 2C2 8.8 2 12 2 12s0 3.2.4 4.7a2.9 2.9 0 0 0 2 2C6.1 19 12 19 12 19s5.9 0 7.6-.3a2.9 2.9 0 0 0 2-2C22 15.2 22 12 22 12zM10 15.5v-7l6 3.5-6 3.5z"/></svg>',
    twitter: '<svg viewBox="0 0 24 24"><path d="M4 4l7.2 9.6L4.3 20H7l5.4-5.1L17 20h3l-7.5-10L19.5 4H17l-5 4.7L7.9 4H4zm2.9 1.6h1.9l9.4 12.8h-1.9L6.9 5.6z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24"><path d="M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H8zm4 2.8a4.2 4.2 0 1 1 0 8.4 4.2 4.2 0 0 1 0-8.4zm0 2a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zm4.6-3.4a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/></svg>',
    soundcloud: '<svg viewBox="0 0 24 24"><path d="M2 14v3h1v-3H2zm2-2v5h1v-5H4zm2-1v6h1v-6H6zm2 .6v5.4h1V11.6H8zm2-1.4v6.8h1V10.2h-1zm2.1-1.7c-.2 0-.4 0-.5.1v8.4h7.8a2.7 2.7 0 0 0 0-5.4c-.2 0-.4 0-.6.1a3.6 3.6 0 0 0-6.7-3.2z"/></svg>',
    discord: '<svg viewBox="0 0 24 24"><path d="M19 5.5a16.5 16.5 0 0 0-4-1.2l-.2.4a12 12 0 0 1 3.6 1.4A14.6 14.6 0 0 0 12 4.6a14.6 14.6 0 0 0-6.4 1.5 12 12 0 0 1 3.6-1.4l-.2-.4a16.5 16.5 0 0 0-4 1.2C2.8 9 2.2 12.4 2.4 15.8A16.7 16.7 0 0 0 7.5 18l.7-1.1a10.7 10.7 0 0 1-1.7-.8l.4-.3a12 12 0 0 0 10.2 0l.4.3a10.7 10.7 0 0 1-1.7.8l.7 1.1a16.7 16.7 0 0 0 5.1-2.2c.3-3.9-.7-7.3-2.6-10.3zM9.7 14c-.7 0-1.3-.7-1.3-1.5S9 11 9.7 11s1.3.7 1.3 1.5S10.4 14 9.7 14zm4.6 0c-.7 0-1.3-.7-1.3-1.5s.6-1.5 1.3-1.5 1.3.7 1.3 1.5-.6 1.5-1.3 1.5z"/></svg>',
    twitch: '<svg viewBox="0 0 24 24"><path d="M4 2 2.5 5.5v14H7V22l3-2.5h3.5L19.5 14V2H4zm13.5 11-3 2.5h-3.5L8 18v-2.5H4.5V4h13v9zM14.5 6.5h2v5h-2v-5zm-4 0h2v5h-2v-5z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24"><path d="M14 2h2.6a5.4 5.4 0 0 0 3.4 3.7v2.6a8 8 0 0 1-3.4-1v6.2a5.9 5.9 0 1 1-5.9-5.9c.2 0 .4 0 .6.1v2.7a3.2 3.2 0 1 0 2.3 3.1V2z"/></svg>',
    spotify: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.4 14.4a.7.7 0 0 1-1 .2c-2.6-1.6-5.9-2-9.8-1a.7.7 0 1 1-.3-1.3c4.2-1 7.9-.6 10.8 1.2.4.2.5.6.3.9zm1.2-2.8a.9.9 0 0 1-1.2.3c-3-1.8-7.5-2.4-11-1.3a.9.9 0 1 1-.5-1.7c4-1.2 9-.6 12.4 1.5.4.3.6.8.3 1.2zm.1-2.9C14.4 8.6 9 8.4 5.9 9.3a1 1 0 1 1-.6-2c3.6-1.1 9.6-.9 13.4 1.4a1 1 0 0 1-1 1.7z"/></svg>',
    bandcamp: '<svg viewBox="0 0 24 24"><path d="M3 18h10l6-12H9L3 18z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24"><path d="M14 22v-8h2.7l.4-3.3H14V8.6c0-.9.3-1.6 1.7-1.6h1.5V4a20 20 0 0 0-2.2-.1c-2.2 0-3.7 1.3-3.7 3.8v2.9H9v3.3h2.3V22h2.7z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24"><path d="M4.5 4a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zM3 9h3v11H3V9zm5.5 0h2.9v1.5h.1a3.2 3.2 0 0 1 2.9-1.6c3.1 0 3.6 2 3.6 4.6V20h-3v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V20h-3V9z"/></svg>',
    github: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7c-.1-.3-.5-1.3.1-2.7 0 0 .9-.3 2.9 1a10 10 0 0 1 5.2 0c2-1.3 2.9-1 2.9-1 .6 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.4 4.7-4.6 5 .3.3.6.9.6 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>',
    website: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 8h-3a15 15 0 0 0-1.3-5.3A8 8 0 0 1 18.9 10zM12 4.1c.8 1 1.8 3 2.1 5.9H9.9c.3-2.9 1.3-4.9 2.1-5.9zM9.9 14h4.2c-.3 2.9-1.3 4.9-2.1 5.9-.8-1-1.8-3-2.1-5.9zM4 12a8 8 0 0 1 .1-2h3a17 17 0 0 0 0 4h-3A8 8 0 0 1 4 12zm1.1 6a8 8 0 0 1-.5-1.3h3a15 15 0 0 0 1.3 5.3A8 8 0 0 1 5.1 18zm7.6 4c.8-1 1.8-3 2.1-5.3h3A8 8 0 0 1 12.7 22zM17 14a17 17 0 0 0 0-4h3a8 8 0 0 1 0 4h-3z"/></svg>'
  };

  const ICON_RULES = [
    [/youtube|yt\b/i, "youtube"],
    [/twitter|\bx\b/i, "twitter"],
    [/instagram|\big\b/i, "instagram"],
    [/soundcloud/i, "soundcloud"],
    [/discord/i, "discord"],
    [/twitch/i, "twitch"],
    [/tiktok/i, "tiktok"],
    [/spotify/i, "spotify"],
    [/bandcamp/i, "bandcamp"],
    [/facebook|\bfb\b/i, "facebook"],
    [/linkedin/i, "linkedin"],
    [/github/i, "github"],
    [/website|portfolio|home ?page/i, "website"],
  ];

  function iconFor(label) {
    const match = ICON_RULES.find(([re]) => re.test(label || ""));
    return ICONS[match ? match[1] : "link"];
  }

  function el(tag, className, html) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  function renderContactLinks(container, contact, { compact }) {
    container.innerHTML = "";
    if (contact.email) {
      const a = el("a", "", `${ICONS.mail}<span>${compact ? "Email" : contact.email}</span>`);
      a.href = `mailto:${contact.email}`;
      container.appendChild(a);
    }
    (contact.socials || []).forEach((s) => {
      if (!s.url) return;
      const a = el("a", "", `${iconFor(s.label)}<span>${s.label}</span>`);
      a.href = s.url;
      a.target = "_blank";
      a.rel = "noopener";
      container.appendChild(a);
    });
  }

  function renderEntry(entry, index) {
    const card = el("div", "entry-card reveal");
    card.style.transitionDelay = `${Math.min(index, 6) * 70}ms`;

    const thumb = el("div", "entry-card__thumb");
    const img = el("img");
    img.src = entry.image || "assets/img/placeholder-thumb.svg";
    img.alt = entry.title || "";
    img.loading = "lazy";
    thumb.appendChild(img);
    thumb.appendChild(el("div", "entry-card__play", ICONS.play));
    card.appendChild(thumb);

    const body = el("div", "entry-card__body");
    body.appendChild(el("div", "entry-card__title", entry.title || "Untitled"));
    if (entry.subtitle) body.appendChild(el("div", "entry-card__subtitle", entry.subtitle));
    if (entry.description) body.appendChild(el("div", "entry-card__desc", entry.description));

    const href = entry.embed || entry.link;
    if (href) {
      const a = el("a", "entry-card__link", "View project →");
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener";
      body.appendChild(a);
    }

    card.appendChild(body);
    return card;
  }

  function renderCategory(key, entries) {
    const grid = document.querySelector(`.work-grid[data-category="${key}"]`);
    if (!grid) return;
    grid.innerHTML = "";
    if (!entries || entries.length === 0) {
      grid.appendChild(el("p", "work-empty", "More coming soon."));
      return;
    }
    entries.forEach((entry, i) => grid.appendChild(renderEntry(entry, i)));
  }

  function initScrollEffects() {
    const revealTargets = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in-view");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
      );
      revealTargets.forEach((target) => observer.observe(target));
      // Safety net: force-reveal anything still hidden after a few seconds
      // (e.g. if a layout quirk keeps an element from ever intersecting).
      setTimeout(() => revealTargets.forEach((t) => t.classList.add("in-view")), 4000);
    } else {
      revealTargets.forEach((target) => target.classList.add("in-view"));
    }

    const panel = document.querySelector(".contact-panel");
    if (panel) {
      const onScroll = () => panel.classList.toggle("is-stuck", window.scrollY > 40);
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }
  }

  async function loadJSON(path) {
    const res = await fetch(path, { cache: "no-store" });
    if (!res.ok) throw new Error(`Failed to load ${path}: ${res.status}`);
    return res.json();
  }

  async function init() {
    try {
      const site = await loadJSON("data/site.json");
      document.getElementById("brand-name").textContent = site.brand?.name || "KaktusDoesMusic";
      document.getElementById("brand-tagline").textContent = site.brand?.tagline || "Independent Musician";
      document.title = `${site.brand?.name || "KaktusDoesMusic"} — ${site.brand?.tagline || "Independent Musician"}`;

      renderContactLinks(document.getElementById("mini-contact-links"), site.contact || {}, { compact: true });
      renderContactLinks(document.getElementById("full-contact-links"), site.contact || {}, { compact: false });

      const kofiLink = document.getElementById("kofi-link");
      if (site.contact?.kofi) {
        kofiLink.href = site.contact.kofi;
      } else {
        kofiLink.style.display = "none";
      }

      document.getElementById("copyright").textContent =
        `© ${new Date().getFullYear()} ${site.brand?.name || "KaktusDoesMusic"}. All rights reserved.`;
    } catch (err) {
      console.error(err);
    }

    try {
      const works = await loadJSON("data/works.json");
      ["videogames", "film", "mods", "apps"].forEach((key) => renderCategory(key, works[key]));
    } catch (err) {
      console.error(err);
    }

    initScrollEffects();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
