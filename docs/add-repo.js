const storeUrl =
  "https://github.com/Manatan-Community/extensions/releases/latest/download/store.mns";
const params = new URLSearchParams(window.location.search);
const legacy = params.get("format") === "legacy";
const compatible = ["compat", "store"].includes(params.get("format"));
const catalogFile = compatible ? "index.json" : "store.mns";
const repoUrls = {
  manga:
    "https://raw.githubusercontent.com/Manatan-Community/extensions/main/manga.min.json",
  video:
    "https://raw.githubusercontent.com/Manatan-Community/extensions/main/video.min.json",
  novel:
    "https://raw.githubusercontent.com/Manatan-Community/extensions/main/novel.min.json",
  mihonManga:
    legacy ? "https://raw.githubusercontent.com/keiyoushi/extensions/repo/index.pb" : "https://manatan-community.github.io/extensions/mihon/" + catalogFile,
  aniyomiVideo:
    legacy ? "https://raw.githubusercontent.com/yuzono/anime-repo/repo/index.min.json" : "https://manatan-community.github.io/extensions/aniyomi/" + catalogFile,
};

const reposByMedia = {
  manga: [
    { label: "Manatan manga", url: repoUrls.manga },
    { label: "Mihon Manga Extensions", url: repoUrls.mihonManga },
  ],
  video: [
    { label: "Manatan video", url: repoUrls.video },
    { label: "Aniyomi Video Extensions", url: repoUrls.aniyomiVideo },
  ],
  novel: [{ label: "Manatan novel", url: repoUrls.novel }],
};

if (!legacy) {
  for (const media of Object.keys(reposByMedia)) {
    repoUrls[media] = storeUrl;
    reposByMedia[media][0] = { label: "Manatan Community", url: storeUrl };
  }
  const cards = [...document.querySelectorAll(".manual-card")];
  cards[0].querySelector("h3").textContent = "Manatan Community";
  cards[0].querySelector("p").textContent =
    "Manga, video, novels and offline pronunciation audio.";
  cards[1].remove();
  cards[2].remove();
}
if (legacy) {
  document.querySelector("h1").textContent = "Set up older versions";
  document.querySelector(".lede").textContent =
    "For Manatan before 6.4.28, All adds separate manga, video and novel feeds plus Mihon and Aniyomi.";
  document.querySelector("#manual h2").textContent = "Repository URLs";
}
const compatLink = document.querySelector("#compat-switch");
if (compatible) {
  document.querySelector("h1").textContent = "Set up Manatan 6.4.28–6.4.30";
  compatLink.textContent = "Use the new forwarding stores";
}
const modeLink = document.querySelector("#format-switch");
modeLink.textContent = legacy
  ? "Use the new forwarding stores"
  : "Manatan before 6.4.28";
const repoLabels = {
  bundle: "All Repositories",
  manga: "Manga Repositories",
  video: "Video Repositories",
  novel: "Novel Repository",
};

const validRepos = ["bundle", "manga", "video", "novel"];
const initialRepo = validRepos.includes(params.get("repo"))
  ? params.get("repo")
  : "bundle";
const landing = !/\/add-repo\/(?:index\.html)?$/.test(
  new URL(window.location.href).pathname,
);
const autoOpen = !landing && params.get("open") !== "0";

const callbackUrl = document.querySelector("#callback-url");
const schemeLink = document.querySelector("#scheme-link");
const androidIntent = document.querySelector("#android-intent");
const fallbackLink = document.querySelector("#fallback-link");
const autoOpenLink = document.querySelector("#auto-open");
const copyCallback = document.querySelector("#copy-callback");
const status = document.querySelector("#status");

let selectedRepo = initialRepo;
let currentSchemeUrl = "";
let currentIntentUrl = "";

for (const [key, url] of Object.entries(repoUrls)) {
  const target = document.querySelector(`[data-url="${key}"]`);
  if (target) target.textContent = url;
}

document.querySelectorAll(".repo-option").forEach((button) => {
  button.addEventListener("click", () => {
    selectedRepo = button.dataset.repo;
    setRepo(selectedRepo, false);
    openManatan();
  });
});

document.querySelectorAll("[data-copy-url]").forEach((button) => {
  button.addEventListener("click", () =>
    copyText(button, repoUrls[button.dataset.copyUrl]),
  );
});

document.querySelector("[data-copy-all]").addEventListener("click", (event) => {
  copyText(event.currentTarget, allRepositoryLines().join("\n"));
});

copyCallback.addEventListener("click", () =>
  copyText(copyCallback, currentSchemeUrl),
);

autoOpenLink.addEventListener("click", (event) => {
  event.preventDefault();
  setRepo("bundle", false);
  openManatan();
});

setRepo(selectedRepo, autoOpen);

function setRepo(repo, shouldOpen) {
  selectedRepo = repo;
  document.querySelectorAll(".repo-option").forEach((button) => {
    button.classList.toggle("active", button.dataset.repo === repo);
  });

  currentSchemeUrl = buildSchemeUrl(repo);
  currentIntentUrl = buildIntentUrl(currentSchemeUrl);
  callbackUrl.textContent = currentSchemeUrl;
  schemeLink.href = currentSchemeUrl;
  androidIntent.href = currentIntentUrl;
  autoOpenLink.href = buildSchemeUrl("bundle");

  const url = new URL(window.location.href);
  url.searchParams.set("repo", repo);
  if (!shouldOpen) url.searchParams.set("open", "0");
  if (!landing) window.history.replaceState(null, "", url);
  fallbackLink.href = buildFallbackUrl(repo);
  const alternate = new URL(buildFallbackUrl(repo));
  alternate.searchParams.set("format", legacy ? "forward" : "legacy");
  alternate.searchParams.set("open", "1");
  modeLink.href = alternate.href;
  const bundle = new URL(buildFallbackUrl("bundle"));
  bundle.searchParams.set("format", compatible ? "forward" : "compat");
  bundle.searchParams.set("open", "1");
  compatLink.href = bundle.href;

  autoOpenLink.textContent = legacy
    ? "Add all repositories"
    : "Add all 3 stores";
  status.textContent =
    repo === "bundle"
      ? "Manatan Community, Mihon and Aniyomi"
      : "Selected " + repoLabels[repo];
  if (shouldOpen) window.setTimeout(openManatan, 200);
}

function buildSchemeUrl(repo) {
  const query = new URLSearchParams();
  query.set("name", repoLabels[repo]);
  query.set("source", "manatan-community");

  if (repo === "bundle" || repoUrlsFor(repo).length > 1) {
    for (const [media, repos] of Object.entries(reposForCallback(repo))) {
      for (const item of repos) {
        query.append(`${media}Url`, item.url);
      }
    }
    return `manatan://add-repos?${query.toString()}`;
  }

  query.set("media", repo);
  query.set("url", repoUrlsFor(repo)[0].url);
  return `manatan://add-repo?${query.toString()}`;
}

function reposForCallback(repo) {
  if (repo === "bundle") return reposByMedia;
  return { [repo]: reposByMedia[repo] ?? [] };
}

function repoUrlsFor(repo) {
  return reposByMedia[repo] ?? [];
}

function allRepositoryLines() {
  return [
    ...new Map(
      Object.values(reposByMedia)
        .flat()
        .map((item) => [item.url, item]),
    ).values(),
  ].map((item) => `${item.label}: ${item.url}`);
}

function buildIntentUrl(schemeUrl) {
  const callback = new URL(schemeUrl);
  return `intent://${callback.host}${callback.pathname}${callback.search}#Intent;scheme=manatan;package=com.mangatan.app;S.browser_fallback_url=${encodeURIComponent(buildFallbackUrl(selectedRepo))};end`;
}

function buildFallbackUrl(repo) {
  const fallback = new URL(window.location.href);
  if (landing)
    fallback.pathname = fallback.pathname.replace(
      /(index\.html)?$/,
      "add-repo/",
    );
  fallback.searchParams.delete("project");
  fallback.hash = "";
  fallback.searchParams.set("repo", repo);
  fallback.searchParams.set("open", "0");
  return fallback.toString();
}

function openManatan() {
  status.textContent = "Opening Manatan...";
  const isAndroid = /Android/i.test(navigator.userAgent);
  window.location.href = isAndroid ? currentIntentUrl : currentSchemeUrl;
  window.setTimeout(() => {
    status.textContent = "If Manatan didn’t open, choose Store URLs above.";
  }, 1400);
}

async function copyText(button, text) {
  const original = button.textContent;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = "Copied";
  } catch {
    button.textContent = "Copy failed";
  }
  window.setTimeout(() => {
    button.textContent = original;
  }, 1200);
}
