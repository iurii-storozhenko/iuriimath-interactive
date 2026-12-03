/** Share only the lesson URL: answers, query parameters, and scroll position stay private. */
export function lessonShareData(doc, location = doc.defaultView.location) {
  const canonical = doc
    .querySelector('link[rel="canonical"]')
    ?.getAttribute("href");
  const url = new URL(canonical || location.href, location.href);
  if (!["http:", "https:"].includes(url.protocol))
    throw new TypeError("Use an HTTP preview or published lesson.");
  url.search = "";
  url.hash = "";
  return {
    title: doc.querySelector("main h1")?.textContent.trim() || doc.title,
    text: "Explore this interactive mathematics lesson with IuriiMath.",
    url: url.href,
  };
}

export function socialShareLinks(data) {
  const definitions = [
    ["Facebook", "https://www.facebook.com/sharer/sharer.php", { u: data.url }],
    [
      "LinkedIn",
      "https://www.linkedin.com/sharing/share-offsite/",
      { url: data.url },
    ],
    ["WhatsApp", "https://wa.me/", { text: `${data.title}\n${data.url}` }],
    [
      "X",
      "https://x.com/intent/tweet",
      { text: `${data.title} — IuriiMath Interactive`, url: data.url },
    ],
  ];
  return definitions.map(([name, endpoint, parameters]) => {
    const url = new URL(endpoint);
    Object.entries(parameters).forEach(([key, value]) =>
      url.searchParams.set(key, value),
    );
    return { name, url: url.href };
  });
}

function shareBar(doc, navigator, data) {
  const bar = doc.createElement("section");
  bar.className = "lesson-share";
  bar.setAttribute("aria-label", "Share this lesson");
  const label = doc.createElement("span");
  label.className = "share-label";
  label.textContent = "Share this lesson";
  const actions = doc.createElement("div");
  actions.className = "share-actions";
  const iconControl = (control, iconName, description) => {
    control.classList.add("share-icon");
    control.setAttribute("aria-label", description);
    control.title = description;
    const icon = doc.createElement("i");
    icon.className = `bi bi-${iconName}`;
    icon.setAttribute("aria-hidden", "true");
    control.replaceChildren(icon);
  };
  const share = doc.createElement("button");
  share.className = "button share-native";
  share.type = "button";
  iconControl(share, "share", "More sharing options");
  share.hidden = typeof navigator.share !== "function";
  const copy = doc.createElement("button");
  copy.className = "button share-copy";
  copy.type = "button";
  iconControl(copy, "link-45deg", "Copy lesson link");
  const email = doc.createElement("a");
  email.className = "button share-email";
  iconControl(email, "envelope", "Share by email");
  email.setAttribute(
    "href",
    `mailto:?subject=${encodeURIComponent(`${data.title} — IuriiMath Interactive`)}&body=${encodeURIComponent(`${data.text}\n\n${data.title}\n${data.url}`)}`,
  );
  const status = doc.createElement("span");
  status.className = "share-status";
  status.setAttribute("role", "status");
  const fallback = doc.createElement("label");
  fallback.className = "share-fallback";
  fallback.hidden = true;
  fallback.textContent = "Lesson link";
  const input = doc.createElement("input");
  input.type = "url";
  input.readOnly = true;
  input.value = data.url;
  fallback.append(input);
  const copyLink = async () => {
    fallback.hidden = true;
    status.textContent = "";
    copy.disabled = true;
    try {
      if (!navigator.clipboard?.writeText)
        throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(data.url);
      status.textContent = "Link copied.";
    } catch {
      fallback.hidden = false;
      input.focus();
      input.select?.();
      status.textContent = "Copy the link below.";
    } finally {
      copy.disabled = false;
    }
  };
  copy.addEventListener("click", copyLink);
  share.addEventListener("click", async () => {
    share.disabled = true;
    status.textContent = "";
    fallback.hidden = true;
    try {
      await navigator.share(data);
    } catch (error) {
      if (error.name !== "AbortError") await copyLink();
    } finally {
      share.disabled = false;
    }
  });
  for (const network of socialShareLinks(data)) {
    const link = doc.createElement("a");
    link.className = "button share-social";
    const icons = {
      Facebook: "facebook",
      LinkedIn: "linkedin",
      WhatsApp: "whatsapp",
      X: "twitter-x",
    };
    iconControl(link, icons[network.name], `Share on ${network.name}`);
    link.dataset.network = network.name.toLowerCase();
    link.setAttribute("href", network.url);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute(
      "aria-label",
      `Share on ${network.name} (opens in a new tab)`,
    );
    actions.append(link);
  }
  actions.append(share, copy, email);
  bar.append(label, actions, status, fallback);
  return bar;
}

export function initLessonSharing(
  doc = document,
  navigator = doc.defaultView.navigator,
) {
  const main = doc.querySelector("main"),
    path = main?.querySelector(".lesson-path");
  if (!path || main.querySelector(".lesson-share")) return [];
  let data;
  try {
    data = lessonShareData(doc);
  } catch {
    return [];
  }
  const bottom = shareBar(doc, navigator, data);
  bottom.classList.add("lesson-share-bottom");
  main.append(bottom);
  return [bottom];
}
