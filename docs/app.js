(() => {
  const root = new URL(".", document.currentScript.src);
  const $ = (selector) => document.querySelector(selector);
  const make = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  const types = {
    manga: "Manga",
    video: "Video",
    novel: "Novels",
    audio: "Audio",
    dictionary: "Dictionaries",
    flashcards: "Flashcards",
  };
  const names = new Intl.DisplayNames(["en"], { type: "language" });
  const language = (code) => {
    if (code === "all") return "Multilingual";
    try {
      return names.of(code) || code;
    } catch {
      return code;
    }
  };
  const dialog = $("dialog");
  const search = $("#search");
  const select = $("#language");
  const link = (label, url) => {
    const a = make("a", label);
    a.href = url;
    return a;
  };
  const extra = [
    {
      id: "english-ultimate-audio",
      name: "English Ultimate Audio",
      kind: "audio",
      version: "1.0.1",
      size: 2070899231,
      clips: 450595,
      description: "450,595 offline pronunciation clips for English.",
      lang: "en",
    },
    {
      id: "japanese-ultimate-audio",
      name: "Japanese Ultimate Audio",
      kind: "audio",
      version: "1.0.1",
      size: 3163577748,
      clips: 472955,
      description: "472,955 offline pronunciation clips for Japanese.",
      lang: "ja",
    },
    {
      id: "korean-ultimate-audio",
      name: "Korean Ultimate Audio",
      kind: "audio",
      version: "1.0.1",
      size: 396853954,
      clips: 119167,
      description: "119,167 offline pronunciation clips for Korean.",
      lang: "ko",
    },
    {
      id: "mandarin-ultimate-audio",
      name: "Mandarin Ultimate Audio",
      kind: "audio",
      version: "1.0.1",
      size: 891516540,
      clips: 232900,
      description: "232,900 offline pronunciation clips for Mandarin.",
      lang: "zh",
    },
    {
      id: "spanish-ultimate-audio",
      name: "Spanish Ultimate Audio",
      kind: "audio",
      version: "1.0.1",
      size: 1890292508,
      clips: 433736,
      description: "433,736 offline pronunciation clips for Spanish.",
      lang: "es",
    },
  ];
  const entries = [];
  let filter = "";
  const share = async (button, url) => {
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url });
        return;
      } catch (e) {
        if (e.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt("Copy this link", url);
      return;
    }
    button.textContent = "Copied";
    setTimeout(() => (button.textContent = "Share"), 1400);
  };
  $("#share").onclick = (e) => share(e.currentTarget, root.href);
  const fold = (str) =>
    str.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
  function icon(p) {
    const box = make("i", p.kind === "audio" ? "♫" : p.name.slice(0, 1));
    if (p.iconUrl && /^icons\/[\w/-]+\.png$/.test(p.iconUrl)) {
      const img = make("img");
      img.alt = "";
      img.src = new URL(p.iconUrl, root);
      img.onerror = () => (box.textContent = p.name.slice(0, 1));
      box.replaceChildren(img);
    }
    return box;
  }
  function describe(p) {
    return p.clips
      ? p.clips.toLocaleString("en-US") + " clips"
      : p.languages.length > 3
        ? p.languages.length + " languages"
        : p.languages.join(", ");
  }
  function size(p) {
    const unit = p.size >= 1e9 ? "GB" : "MB";
    return (p.size / (unit === "GB" ? 1e9 : 1e6)).toFixed(2) + " " + unit;
  }
  function detail(p) {
    const body = $("#detail");
    const description = p.clips ? p.description : p.languages.join(", ");
    body.className = p.kind;
    body.replaceChildren(
      icon(p),
      make("h2", p.name),
      make("p", description),
      make(
        "p",
        [types[p.kind], "v" + p.version, size(p), p.contentRating]
          .filter(Boolean)
          .join(" · "),
      ),
    );
    const actions = make("div", null, "actions");
    const install = link(
      "Install in Manatan",
      "manatan://add-repo?creation=Manatan-Community%2Fextensions&project=" +
        encodeURIComponent(p.id),
    );
    const copy = make("button", "Share");
    copy.onclick = () =>
      share(copy, new URL("?project=" + encodeURIComponent(p.id), root).href);
    actions.append(install, copy);
    const tag = encodeURIComponent(p.id + "-v" + p.version);
    const releases =
      "https://github.com/Manatan-Community/extensions/releases/";
    const download =
      p.kind === "audio"
        ? link("View release files", releases + "tag/" + tag)
        : link(
            "Download package",
            releases +
              "download/" +
              tag +
              "/" +
              encodeURIComponent(p.id + "-" + p.version + ".manatanext"),
          );
    const packageLink = download.href;
    const copyUrl = make("button", "Copy URL");
    copyUrl.onclick = () => copyText(copyUrl, packageLink);
    const links = make("div", null, "endpoint-grid");
    links.append(download, copyUrl);
    body.append(actions, links);
    dialog.showModal();
  }
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close();
  };
  function render() {
    const words = fold(search.value).split(/\s+/).filter(Boolean);
    const visible = entries.filter(
      (p) =>
        (!filter || p.kind === filter) &&
        (!select.value || p.languages.includes(select.value)) &&
        words.every((word) => p.key.includes(word)),
    );
    $("#list").replaceChildren(
      ...visible.map((p) => {
        const card = make("button", null, "project " + p.kind);
        const label = make("span");
        label.append(
          make("small", types[p.kind]),
          make("strong", p.name),
          make(
            "small",
            describe(p) +
              " · " +
              size(p) +
              (p.contentRating === "adult" ? " · 18+" : ""),
          ),
        );
        card.append(icon(p), label, make("span", "›"));
        card.onclick = () => detail(p);
        return card;
      }),
    );
    $("#results").textContent = visible.length
      ? visible.length + " of " + entries.length + " projects"
      : "No matching projects. Try another search or language.";
  }
  function show() {
    for (const p of entries) {
      const langs = (p.sources || []).map((s) => s.lang).filter(Boolean);
      p.languages = [
        ...new Set(
          langs.length ? langs.map(language) : [language(p.lang || "all")],
        ),
      ];
      p.key = fold(
        [
          p.name,
          p.id,
          types[p.kind],
          ...p.languages,
          ...langs,
          ...(p.sourceNames || []),
        ].join(" "),
      );
    }
    entries.sort((a, b) => a.name.localeCompare(b.name, "en"));
    for (const name of [...new Set(entries.flatMap((p) => p.languages))].sort())
      select.add(new Option(name, name));
    for (const [key, label] of Object.entries({ "": "All", ...types })) {
      const count = entries.filter((p) => !key || p.kind === key).length;
      if (!count) continue;
      const chip = make("button", label + " " + count);
      chip.setAttribute("aria-pressed", String(!key));
      chip.onclick = () => {
        filter = key;
        for (const item of $(".chips").children)
          item.setAttribute("aria-pressed", String(item === chip));
        render();
      };
      $(".chips").append(chip);
    }
    search.oninput = select.onchange = render;
    render();
    const requested = entries.find((p) => p.id === params.get("project"));
    if (requested && landing) detail(requested);
  }
  async function load() {
    try {
      const response = await fetch(new URL("catalog.min.json", root), {
        cache: "no-cache",
      });
      if (!response.ok) throw Error();
      for (const p of await response.json())
        entries.push({ ...p, kind: p.contentType });
    } catch {
      $("#warning").textContent =
        "Extensions couldn’t load. Refresh to try again.";
    }
    if (!legacy) entries.push(...extra);
    show();
  }
  load();
})();
