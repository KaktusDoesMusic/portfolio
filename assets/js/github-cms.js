/**
 * Minimal browser-side GitHub Contents API client.
 * Lets a static admin page read/write files in a repo directly from the
 * browser using a personal access token — no backend server required.
 */
(function (global) {
  "use strict";

  const API_ROOT = "https://api.github.com";

  function b64EncodeUnicode(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    bytes.forEach((b) => (binary += String.fromCharCode(b)));
    return btoa(binary);
  }

  function b64DecodeUnicode(b64) {
    const binary = atob(b64.replace(/\n/g, ""));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  class GitHubCMS {
    constructor({ owner, repo, branch, token }) {
      this.owner = owner;
      this.repo = repo;
      this.branch = branch || "main";
      this.token = token;
    }

    _headers(extra) {
      return Object.assign(
        {
          Authorization: `Bearer ${this.token}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
        },
        extra || {}
      );
    }

    _contentsUrl(path) {
      return `${API_ROOT}/repos/${this.owner}/${this.repo}/contents/${path}`;
    }

    /** Verifies token + repo access. Throws with a readable message on failure. */
    async verify() {
      const res = await fetch(`${API_ROOT}/repos/${this.owner}/${this.repo}`, {
        headers: this._headers(),
      });
      if (!res.ok) {
        if (res.status === 404) throw new Error("Repository not found (check owner/repo).");
        if (res.status === 401) throw new Error("Invalid token.");
        if (res.status === 403) throw new Error("Token lacks access to this repository.");
        throw new Error(`GitHub responded with ${res.status}`);
      }
      return res.json();
    }

    /** Returns { data, sha } where data is the parsed JSON file content. */
    async getJSON(path) {
      const url = `${this._contentsUrl(path)}?ref=${encodeURIComponent(this.branch)}`;
      const res = await fetch(url, { headers: this._headers() });
      if (!res.ok) {
        throw new Error(`Could not load ${path} (${res.status})`);
      }
      const json = await res.json();
      const text = b64DecodeUnicode(json.content);
      return { data: JSON.parse(text), sha: json.sha };
    }

    /** Writes a JS object back as pretty-printed JSON. sha required when updating an existing file. */
    async putJSON(path, dataObj, sha, message) {
      const body = {
        message: message || `Update ${path}`,
        content: b64EncodeUnicode(JSON.stringify(dataObj, null, 2)),
        branch: this.branch,
      };
      if (sha) body.sha = sha;

      const res = await fetch(this._contentsUrl(path), {
        method: "PUT",
        headers: this._headers({ "Content-Type": "application/json" }),
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || `Failed to save ${path} (${res.status})`);
      }
      return res.json();
    }

    /** Uploads a binary file (e.g. an image) from a base64 data URL. Returns the repo-relative path. */
    async putBinary(path, base64Data, message) {
      const res = await fetch(this._contentsUrl(path), {
        method: "PUT",
        headers: this._headers({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          message: message || `Upload ${path}`,
          content: base64Data,
          branch: this.branch,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || `Failed to upload ${path} (${res.status})`);
      }
      return path;
    }
  }

  global.GitHubCMS = GitHubCMS;
})(window);
