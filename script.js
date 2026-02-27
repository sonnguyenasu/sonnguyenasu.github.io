const typedLine = document.getElementById("typed-line");
let message = "./run_ai_security_briefing.sh";
let index = 0;
let typeTimer;

const promptLine = document.getElementById("prompt-line");
const heroStatus = document.getElementById("hero-status");
const heroName = document.getElementById("hero-name");
const heroSummary = document.getElementById("hero-summary");
const focusChips = document.getElementById("focus-chips");
const modeLabel = document.getElementById("mode-label");
const metaDescription = document.getElementById("meta-description");
const papersList = document.getElementById("papers-list");
const scholarLink = document.getElementById("scholar-link");
const githubLink = document.getElementById("github-link");
const impactList = document.getElementById("impact-list");
const intelSearch = document.getElementById("intel-search");
const chatbotToggle = document.getElementById("chatbot-toggle");
const chatbotPanel = document.getElementById("chatbot-panel");
const chatbotClose = document.getElementById("chatbot-close");
const chatbotLoadModel = document.getElementById("chatbot-load-model");
const chatbotStatus = document.getElementById("chatbot-status");
const chatbotMessages = document.getElementById("chatbot-messages");
const chatbotForm = document.getElementById("chatbot-form");
const chatbotInput = document.getElementById("chatbot-input");

const chatbotStore = {
  site: {},
  papers: [],
  posts: [],
  postBodies: {},
  rawYaml: {
    site: "",
    papers: "",
    highlights: "",
  },
};

const ragState = {
  corpus: [],
  index: null,
};

const llmState = {
  engine: null,
  loading: false,
  ready: false,
};

const LOCAL_MODEL_NAME = "Qwen2.5-1.5B-Instruct-q4f32_1-MLC";

function typeEffect() {
  if (!typedLine || index > message.length) {
    return;
  }

  typedLine.textContent = message.slice(0, index);
  index += 1;
  typeTimer = setTimeout(typeEffect, 80);
}

function startTypeEffect(newMessage) {
  if (typeof newMessage === "string" && newMessage.trim()) {
    message = newMessage;
  }

  if (!typedLine) {
    return;
  }

  clearTimeout(typeTimer);
  index = 0;
  typedLine.textContent = "";
  typeEffect();
}

startTypeEffect();

const canvas = document.getElementById("matrix-canvas");
const context = canvas?.getContext("2d");
const chars = "AISECURITY01{}[]<>#/\\*THREATMODEL";
let rainColumns = [];
let fontSize = 14;

function resizeCanvas() {
  if (!canvas || !context) {
    return;
  }

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const totalColumns = Math.floor(canvas.width / fontSize);
  rainColumns = Array(totalColumns).fill(1);
}

function drawMatrix() {
  if (!canvas || !context) {
    return;
  }

  context.fillStyle = "rgba(3, 9, 10, 0.08)";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "#7aa2ff";
  context.font = `${fontSize}px monospace`;

  for (let column = 0; column < rainColumns.length; column += 1) {
    const randomChar = chars.charAt(Math.floor(Math.random() * chars.length));
    context.fillText(randomChar, column * fontSize, rainColumns[column] * fontSize);

    if (rainColumns[column] * fontSize > canvas.height && Math.random() > 0.975) {
      rainColumns[column] = 0;
    }

    rainColumns[column] += 1;
  }
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
setInterval(drawMatrix, 45);

const blogList = document.getElementById("blog-list");
const postReader = document.getElementById("post-reader");
const postContent = document.getElementById("post-content");
const closePostButton = document.getElementById("close-post");

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function applyInlineMarkdown(text) {
  let line = escapeHtml(text);
  line = line.replace(/`([^`]+)`/g, "<code>$1</code>");
  line = line.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  line = line.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  line = line.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  return line;
}

function markdownToHtml(markdownText) {
  const lines = markdownText.replace(/\r/g, "").split("\n");
  const htmlParts = [];
  let inCodeBlock = false;
  let inList = false;
  let listType = "ul";
  let codeLines = [];

  function closeListIfNeeded() {
    if (inList) {
      htmlParts.push(`</${listType}>`);
      inList = false;
      listType = "ul";
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();

    if (line.startsWith("```")) {
      if (!inCodeBlock) {
        closeListIfNeeded();
        inCodeBlock = true;
        codeLines = [];
      } else {
        htmlParts.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
        inCodeBlock = false;
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(rawLine);
      continue;
    }

    if (line === "") {
      closeListIfNeeded();
      continue;
    }

    if (line.startsWith("### ")) {
      closeListIfNeeded();
      htmlParts.push(`<h3>${applyInlineMarkdown(line.slice(4))}</h3>`);
      continue;
    }

    if (line.startsWith("## ")) {
      closeListIfNeeded();
      htmlParts.push(`<h2>${applyInlineMarkdown(line.slice(3))}</h2>`);
      continue;
    }

    if (line.startsWith("# ")) {
      closeListIfNeeded();
      htmlParts.push(`<h1>${applyInlineMarkdown(line.slice(2))}</h1>`);
      continue;
    }

    if (line.startsWith("> ")) {
      closeListIfNeeded();
      htmlParts.push(`<blockquote>${applyInlineMarkdown(line.slice(2))}</blockquote>`);
      continue;
    }

    const unorderedMatch = line.match(/^[-*]\s+(.+)/);
    if (unorderedMatch) {
      if (!inList || listType !== "ul") {
        closeListIfNeeded();
        inList = true;
        listType = "ul";
        htmlParts.push("<ul>");
      }
      htmlParts.push(`<li>${applyInlineMarkdown(unorderedMatch[1])}</li>`);
      continue;
    }

    const orderedMatch = line.match(/^\d+\.\s+(.+)/);
    if (orderedMatch) {
      if (!inList || listType !== "ol") {
        closeListIfNeeded();
        inList = true;
        listType = "ol";
        htmlParts.push("<ol>");
      }
      htmlParts.push(`<li>${applyInlineMarkdown(orderedMatch[1])}</li>`);
      continue;
    }

    closeListIfNeeded();
    htmlParts.push(`<p>${applyInlineMarkdown(line)}</p>`);
  }

  closeListIfNeeded();

  if (inCodeBlock) {
    htmlParts.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
  }

  return htmlParts.join("\n");
}

async function loadPost(markdownPath) {
  if (!postReader || !postContent) {
    return;
  }

  postReader.classList.remove("hidden");
  postContent.innerHTML = "<p>Loading post...</p>";

  try {
    const response = await fetch(markdownPath, { cache: "no-cache" });

    if (!response.ok) {
      throw new Error(`Unable to load ${markdownPath}`);
    }

    const markdownText = await response.text();
    postContent.innerHTML = markdownToHtml(markdownText);
    postReader.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch {
    postContent.innerHTML =
      "<p>Failed to load this post. Check the markdown file path and try again.</p>";
  }
}

function normalizePostPath(fileName) {
  if (fileName.startsWith("posts/")) {
    return fileName;
  }
  return `posts/${fileName}`;
}

function renderBlogPosts(posts) {
  if (!blogList) {
    return;
  }

  if (!Array.isArray(posts) || posts.length === 0) {
    blogList.innerHTML =
      '<p class="small-note">No posts found in posts/. Add markdown files, run the index build script, and refresh.</p>';
    chatbotStore.posts = [];
    rebuildRagIndex();
    updateCounts();
    return;
  }

  chatbotStore.posts = posts;

  const fallbackFigures = ["assets/fig-blog-1.svg", "assets/fig-blog-2.svg"];

  blogList.innerHTML = posts
    .map((post, index) => {
      const title = post.title || "Untitled Post";
      const date = post.date || "Undated";
      const summary = post.summary || "No summary available.";
      const markdownPath = normalizePostPath(post.file || "");
      const figure = post.figure || fallbackFigures[index % fallbackFigures.length];

      if (!markdownPath || markdownPath === "posts/") {
        return "";
      }

      return `
        <article class="card">
          <div class="card-layout">
            <div class="card-copy">
              <p class="meta">${escapeHtml(date)}</p>
              <h3>${escapeHtml(title)}</h3>
              <p>${escapeHtml(summary)}</p>
              <a href="#post-reader" class="open-post" data-markdown="${escapeHtml(markdownPath)}" aria-label="Read post">Open post →</a>
            </div>
            <img class="card-figure" src="${escapeHtml(figure)}" alt="Cover figure for ${escapeHtml(title)}" />
          </div>
        </article>
      `;
    })
    .join("");

  updateCounts();
  attachCardTilt();
  rebuildRagIndex();
}

async function loadBlogIndex() {
  if (!blogList) {
    return;
  }

  try {
    const response = await fetch("posts/index.json", { cache: "no-store" });

    if (!response.ok) {
      throw new Error("Unable to load posts index");
    }

    const posts = await response.json();
    renderBlogPosts(posts);
    await preloadPostBodies(posts);
    rebuildRagIndex();
  } catch {
    blogList.innerHTML =
      '<p class="small-note">Unable to load posts/index.json. Run the post index build script and refresh.</p>';
    updateCounts();
  }
}

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) {
    return;
  }

  const openPostLink = target.closest(".open-post");
  if (!openPostLink) {
    return;
  }

  event.preventDefault();
  const markdownPath = openPostLink.getAttribute("data-markdown");
  if (!markdownPath) {
    return;
  }

  loadPost(markdownPath);
});

closePostButton?.addEventListener("click", () => {
  postReader?.classList.add("hidden");
});

async function fetchYaml(path) {
  const response = await fetch(path, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Unable to load ${path}`);
  }

  const text = await response.text();

  if (window.jsyaml?.load) {
    try {
      return window.jsyaml.load(text);
    } catch (parserError) {
      console.warn(`js-yaml failed for ${path}, falling back to local parser.`, parserError);
    }
  }

  return parseSimpleYaml(text);
}

async function fetchTextFile(path) {
  const response = await fetch(path, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Unable to load ${path}`);
  }
  return response.text();
}

function parseScalar(value) {
  const trimmed = value.trim();
  if (trimmed === "") {
    return "";
  }

  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"'))
    || (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }

  if (trimmed === "true") {
    return true;
  }
  if (trimmed === "false") {
    return false;
  }
  if (trimmed === "null") {
    return null;
  }

  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return Number(trimmed);
  }

  return trimmed;
}

function splitKeyValue(content) {
  const separatorIndex = content.indexOf(":");
  if (separatorIndex < 0) {
    return null;
  }

  const key = content.slice(0, separatorIndex).trim();
  const value = content.slice(separatorIndex + 1).trim();
  return { key, value };
}

function nextMeaningfulLine(lines, startIndex) {
  for (let cursor = startIndex + 1; cursor < lines.length; cursor += 1) {
    const candidate = lines[cursor];
    if (!candidate || !candidate.trim()) {
      continue;
    }
    return candidate;
  }
  return null;
}

function parseSimpleYaml(yamlText) {
  const lines = yamlText.replace(/\t/g, "  ").replace(/\r/g, "").split("\n");
  const root = {};
  const stack = [{ indent: -1, container: root, type: "object" }];

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const rawLine = lines[lineIndex];
    if (!rawLine || !rawLine.trim()) {
      continue;
    }

    const indent = rawLine.match(/^\s*/)?.[0]?.length ?? 0;
    const content = rawLine.trim();

    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) {
      stack.pop();
    }

    const parent = stack[stack.length - 1];

    if (content.startsWith("- ")) {
      if (parent.type !== "array") {
        throw new Error(`Invalid YAML list item at line ${lineIndex + 1}`);
      }

      const itemContent = content.slice(2).trim();
      if (!itemContent) {
        const nestedObject = {};
        parent.container.push(nestedObject);
        stack.push({ indent, container: nestedObject, type: "object" });
        continue;
      }

      const inlineEntry = splitKeyValue(itemContent);
      if (inlineEntry && inlineEntry.key) {
        const nestedObject = {
          [inlineEntry.key]: parseScalar(inlineEntry.value),
        };
        parent.container.push(nestedObject);
        stack.push({ indent, container: nestedObject, type: "object" });
        continue;
      }

      parent.container.push(parseScalar(itemContent));
      continue;
    }

    const keyValue = splitKeyValue(content);
    if (!keyValue || !keyValue.key) {
      throw new Error(`Invalid YAML entry at line ${lineIndex + 1}`);
    }

    const { key, value } = keyValue;
    if (value) {
      parent.container[key] = parseScalar(value);
      continue;
    }

    const nextLine = nextMeaningfulLine(lines, lineIndex);
    const shouldCreateArray = Boolean(
      nextLine
      && (nextLine.match(/^\s*/)?.[0]?.length ?? 0) > indent
      && nextLine.trim().startsWith("- "),
    );

    if (shouldCreateArray) {
      const nestedArray = [];
      parent.container[key] = nestedArray;
      stack.push({ indent, container: nestedArray, type: "array" });
    } else {
      const nestedObject = {};
      parent.container[key] = nestedObject;
      stack.push({ indent, container: nestedObject, type: "object" });
    }
  }

  return root;
}

function renderSiteConfig(config) {
  if (!config || typeof config !== "object") {
    return;
  }

  chatbotStore.site = config;

  if (config.title) {
    document.title = config.title;
  }

  if (metaDescription && config.description) {
    metaDescription.setAttribute("content", config.description);
  }

  if (promptLine && config.prompt) {
    promptLine.textContent = config.prompt;
  }

  if (heroStatus && config.status) {
    heroStatus.textContent = config.status;
  }

  if (heroName && config.name) {
    heroName.textContent = config.name;
    heroName.setAttribute("data-text", config.name);
  }

  if (heroSummary && config.summary) {
    heroSummary.textContent = config.summary;
  }

  if (focusChips) {
    const chips = Array.isArray(config.focusAreas) ? config.focusAreas : [];
    focusChips.innerHTML = chips.map((item) => `<span class="chip">${escapeHtml(String(item))}</span>`).join("");
  }

  if (modeLabel && config.mode) {
    modeLabel.textContent = config.mode;
  }

  if (contactEmail && config.email) {
    const email = String(config.email);
    contactEmail.textContent = email;
    contactEmail.setAttribute("href", `mailto:${email}`);
  }

  if (scholarLink && config.scholar) {
    if (config.scholar.url) {
      scholarLink.setAttribute("href", String(config.scholar.url));
    }
    scholarLink.textContent = String(config.scholar.label || "Scholar profile");
  }

  if (githubLink && config.github) {
    if (config.github.url) {
      githubLink.setAttribute("href", String(config.github.url));
    }
    githubLink.textContent = String(config.github.label || config.github.url || "GitHub");
  }

  startTypeEffect(config.command);
  rebuildRagIndex();
}

function renderPapers(payload) {
  if (!papersList) {
    return;
  }

  const papers = Array.isArray(payload?.papers) ? payload.papers : [];
  chatbotStore.papers = papers;

  if (papers.length === 0) {
    papersList.innerHTML = '<p class="small-note">No papers configured in content/papers.yml.</p>';
    updateCounts();
    return;
  }

  papersList.innerHTML = papers
    .map((paper) => {
      const title = escapeHtml(String(paper.title || "Untitled"));
      const meta = escapeHtml(String(paper.meta || ""));
      const authors = escapeHtml(String(paper.authors || ""));
      const link = escapeHtml(String(paper.link || "#"));
      const linkLabel = escapeHtml(String(paper.linkLabel || "Read publication →"));
      const figure = escapeHtml(String(paper.figure || "assets/fig-paper-1.svg"));
      const alt = escapeHtml(String(paper.alt || `System figure for ${title}`));

      return `
        <article class="card">
          <div class="card-layout">
            <div class="card-copy">
              <p class="meta">${meta}</p>
              <h3>${title}</h3>
              <p>${authors}</p>
              <a href="${link}" aria-label="Read paper">${linkLabel}</a>
            </div>
            <img class="card-figure" src="${figure}" alt="${alt}" />
          </div>
        </article>
      `;
    })
    .join("");

  updateCounts();
  attachCardTilt();
  applySearchFilter();
  rebuildRagIndex();
}

function renderImpactSnapshot(payload) {
  if (!impactList) {
    return;
  }

  const highlights = Array.isArray(payload?.highlights) ? payload.highlights : [];
  if (highlights.length === 0) {
    impactList.innerHTML = '<p class="small-note">No impact highlights configured.</p>';
    return;
  }

  impactList.innerHTML = highlights
    .map((item) => {
      const value = escapeHtml(String(item.value || "—"));
      const label = escapeHtml(String(item.label || "Metric"));
      return `<article class="impact-card"><p class="impact-value">${value}</p><p class="impact-label">${label}</p></article>`;
    })
    .join("");
}

async function loadYamlContent() {
  try {
    const [siteConfig, papersConfig, highlightsConfig, rawSiteYaml, rawPapersYaml, rawHighlightsYaml] = await Promise.all([
      fetchYaml("content/site.yml"),
      fetchYaml("content/papers.yml"),
      fetchYaml("content/highlights.yml").catch(() => ({ highlights: [] })),
      fetchTextFile("content/site.yml").catch(() => ""),
      fetchTextFile("content/papers.yml").catch(() => ""),
      fetchTextFile("content/highlights.yml").catch(() => ""),
    ]);

    chatbotStore.rawYaml.site = rawSiteYaml;
    chatbotStore.rawYaml.papers = rawPapersYaml;
    chatbotStore.rawYaml.highlights = rawHighlightsYaml;

    renderSiteConfig(siteConfig);
    renderPapers(papersConfig);
    renderImpactSnapshot(highlightsConfig);
  } catch (error) {
    console.error("Failed to load content YAML files:", error);
    if (papersList) {
      papersList.innerHTML =
        `<p class="small-note">Failed to load content YAML files: ${escapeHtml(String(error?.message || "Unknown error"))}</p>`;
    }
  }
}

const liveTime = document.getElementById("live-time");
const paperCount = document.getElementById("paper-count");
const postCount = document.getElementById("post-count");
const copyEmailButton = document.getElementById("copy-email");
const contactEmail = document.getElementById("contact-email");
const backToTopButton = document.getElementById("back-to-top");

function updateLiveTime() {
  if (!liveTime) {
    return;
  }

  liveTime.textContent = new Date().toLocaleTimeString("en-US", {
    hour12: false,
  });
}

function updateCounts() {
  const visiblePaperCards = document.querySelectorAll("#papers .card:not(.filtered-out)").length;
  const visiblePostCards = document.querySelectorAll("#blog .card:not(.filtered-out)").length;

  if (paperCount) {
    paperCount.textContent = String(visiblePaperCards);
  }

  if (postCount) {
    postCount.textContent = String(visiblePostCards);
  }
}

function applySearchFilter() {
  const query = (intelSearch?.value || "").trim().toLowerCase();
  document.querySelectorAll("#papers .card, #blog .card").forEach((card) => {
    const text = (card.textContent || "").toLowerCase();
    const matched = query === "" || text.includes(query);
    card.classList.toggle("filtered-out", !matched);
  });
  updateCounts();
}

updateLiveTime();
setInterval(updateLiveTime, 1000);
updateCounts();
loadBlogIndex();
loadYamlContent();

intelSearch?.addEventListener("input", applySearchFilter);

document.addEventListener("keydown", (event) => {
  if (event.key !== "/") {
    return;
  }

  const target = event.target;
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
    return;
  }

  event.preventDefault();
  intelSearch?.focus();
});

function showToast(messageText) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = messageText;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 1600);
}

copyEmailButton?.addEventListener("click", async () => {
  const emailText = contactEmail?.textContent?.trim();

  if (!emailText) {
    return;
  }

  try {
    await navigator.clipboard.writeText(emailText);
    showToast("Email copied to clipboard.");
  } catch {
    showToast("Unable to copy email.");
  }
});

function updateBackToTopVisibility() {
  if (!backToTopButton) {
    return;
  }

  if (window.scrollY > 420) {
    backToTopButton.classList.remove("hidden");
  } else {
    backToTopButton.classList.add("hidden");
  }
}

window.addEventListener("scroll", updateBackToTopVisibility);
updateBackToTopVisibility();

backToTopButton?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function attachCardTilt() {
  document.querySelectorAll(".card").forEach((card) => {
    if (card.dataset.tiltBound === "1") {
      return;
    }

    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const rotateY = ((x / rect.width) - 0.5) * 6;
      const rotateX = ((y / rect.height) - 0.5) * -6;
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    });

    card.dataset.tiltBound = "1";
  });
}

attachCardTilt();

function addChatMessage(role, text) {
  if (!chatbotMessages) {
    return null;
  }

  const line = document.createElement("p");
  line.className = `chat-line ${role}`;
  line.textContent = text;
  chatbotMessages.appendChild(line);
  chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  return line;
}

function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function streamTextToMessageNode(node, text, options = {}) {
  if (!node) {
    return;
  }

  const chunkSize = options.chunkSize ?? 3;
  const delayMs = options.delayMs ?? 18;
  node.textContent = "";

  for (let cursor = 0; cursor < text.length; cursor += chunkSize) {
    node.textContent += text.slice(cursor, cursor + chunkSize);
    if (chatbotMessages) {
      chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }
    await sleep(delayMs);
  }
}

function setChatbotStatus(text) {
  if (chatbotStatus) {
    chatbotStatus.textContent = text;
  }
}

function tokenize(query) {
  return query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 1);
}

function expandQueryTokens(tokens) {
  const expanded = new Set(tokens);
  const synonyms = {
    ai: ["llm", "model", "security"],
    llm: ["ai", "language", "model"],
    security: ["privacy", "secure", "defense", "threat"],
    privacy: ["secure", "confidential", "mpc", "fhe"],
    mpc: ["multiparty", "secure", "computation"],
    paper: ["publication", "research"],
    publication: ["paper", "research"],
    blog: ["post", "article"],
    post: ["blog", "article"],
    federated: ["aggregation", "lora"],
    lora: ["federated", "leakage"],
  };

  tokens.forEach((token) => {
    const mapped = synonyms[token];
    if (!mapped) {
      return;
    }
    mapped.forEach((item) => expanded.add(item));
  });

  return [...expanded];
}

function buildBm25Index(documents) {
  const tokenizedDocs = documents.map((doc) => tokenize(doc.text));
  const documentFrequency = new Map();
  const termFrequencies = [];
  let totalLength = 0;

  tokenizedDocs.forEach((tokens) => {
    const tf = new Map();
    const unique = new Set();
    tokens.forEach((token) => {
      tf.set(token, (tf.get(token) || 0) + 1);
      unique.add(token);
    });
    unique.forEach((token) => {
      documentFrequency.set(token, (documentFrequency.get(token) || 0) + 1);
    });
    termFrequencies.push(tf);
    totalLength += tokens.length;
  });

  return {
    documents,
    tokenizedDocs,
    termFrequencies,
    documentFrequency,
    avgDocLength: documents.length > 0 ? totalLength / documents.length : 0,
  };
}

function bm25Search(query, topK = 4) {
  const indexData = ragState.index;
  if (!indexData || indexData.documents.length === 0) {
    return [];
  }

  const queryTokens = expandQueryTokens(tokenize(query));
  if (queryTokens.length === 0) {
    return [];
  }

  const k1 = 1.5;
  const b = 0.75;
  const n = indexData.documents.length;

  const scored = indexData.documents.map((doc, docIndex) => {
    const tf = indexData.termFrequencies[docIndex];
    const dl = indexData.tokenizedDocs[docIndex].length || 1;
    let score = 0;

    queryTokens.forEach((term) => {
      const termCount = tf.get(term) || 0;
      if (termCount === 0) {
        return;
      }

      const df = indexData.documentFrequency.get(term) || 0;
      const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
      const numerator = termCount * (k1 + 1);
      const denominator = termCount + k1 * (1 - b + b * (dl / (indexData.avgDocLength || 1)));
      score += idf * (numerator / denominator);
    });

    return { ...doc, score };
  });

  return scored
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, topK);
}

function rebuildRagIndex() {
  const documents = [];

  if (chatbotStore.site?.summary) {
    documents.push({
      id: "site-summary",
      type: "profile",
      title: chatbotStore.site?.name || "Profile",
      text: `${chatbotStore.site.summary} ${(chatbotStore.site.focusAreas || []).join(" ")}`,
    });
  }

  chatbotStore.papers.forEach((paper, index) => {
    documents.push({
      id: `paper-${index}`,
      type: "paper",
      title: paper.title || "Untitled paper",
      text: `${paper.meta || ""} ${paper.title || ""} ${paper.authors || ""}`,
      meta: paper.meta || "",
      link: paper.link || "#",
    });
  });

  chatbotStore.posts.forEach((post, index) => {
    const postPath = normalizePostPath(post.file || "");
    const bodyText = chatbotStore.postBodies[postPath] || "";
    documents.push({
      id: `post-${index}`,
      type: "post",
      title: post.title || "Untitled post",
      text: `${post.date || ""} ${post.title || ""} ${post.summary || ""} ${bodyText}`,
      meta: post.date || "",
      link: postPath,
    });
  });

  ragState.corpus = documents;
  ragState.index = buildBm25Index(documents);
}

function retrievalOnlyAnswer(query) {
  const hits = bm25Search(query, 4);

  if (hits.length === 0) {
    return "No strong match found in local site data. Try terms like PETs, CCS, federated, or contact.";
  }

  const lines = hits.map((hit) => {
    if (hit.type === "paper") {
      return `• [Paper] ${hit.title}${hit.meta ? ` (${hit.meta})` : ""}`;
    }
    if (hit.type === "post") {
      return `• [Post] ${hit.title}${hit.meta ? ` (${hit.meta})` : ""}`;
    }
    return `• [Profile] ${hit.title}`;
  });

  return `Top relevant matches from local index:\n${lines.join("\n")}`;
}

function buildRagContext(query) {
  const hits = bm25Search(query, 4);
  if (hits.length === 0) {
    return "No relevant documents found in local site data.";
  }

  return hits
    .map((hit, rank) => `[#${rank + 1}] (${hit.type}) ${hit.title}\n${hit.text}`)
    .join("\n\n");
}

function buildHybridContext(query) {
  const retrievalContext = buildRagContext(query);
  const fullYamlContext = buildFullYamlContext();
  return [
    "RETRIEVAL HITS:",
    retrievalContext,
    "",
    "FULL YAML CONTEXT:",
    fullYamlContext,
  ].join("\n");
}

async function preloadPostBodies(posts) {
  const requests = posts
    .map((post) => normalizePostPath(post.file || ""))
    .filter((path) => path && path !== "posts/" && !chatbotStore.postBodies[path])
    .map(async (path) => {
      try {
        const text = await fetchTextFile(path);
        chatbotStore.postBodies[path] = text.slice(0, 5000);
      } catch {
        chatbotStore.postBodies[path] = "";
      }
    });

  if (requests.length > 0) {
    await Promise.all(requests);
  }
}

function buildFullYamlContext() {
  const siteYaml = chatbotStore.rawYaml.site || "# unavailable";
  const papersYaml = chatbotStore.rawYaml.papers || "# unavailable";
  const highlightsYaml = chatbotStore.rawYaml.highlights || "# unavailable";

  return [
    "FILE: content/site.yml",
    siteYaml,
    "",
    "FILE: content/papers.yml",
    papersYaml,
    "",
    "FILE: content/highlights.yml",
    highlightsYaml,
  ].join("\n");
}

async function loadLocalModel() {
  if (llmState.ready) {
    return true;
  }

  if (llmState.loading) {
    return false;
  }

  llmState.loading = true;
  setChatbotStatus(`Mode: Loading ${LOCAL_MODEL_NAME}... this can take 1-3 minutes on first run.`);

  try {
    if (!window.isSecureContext) {
      throw new Error("Secure context required. Use https:// or http://localhost.");
    }

    if (!navigator.gpu) {
      throw new Error("WebGPU is not available in this browser.");
    }

    const webllm = await import("https://esm.run/@mlc-ai/web-llm");
    const modelCandidates = [
      "Qwen2.5-1.5B-Instruct-q4f32_1-MLC",
      "Qwen2.5-0.5B-Instruct-q4f32_1-MLC",
    ];

    let loadedEngine = null;
    let loadError = null;

    for (const modelId of modelCandidates) {
      try {
        loadedEngine = await webllm.CreateMLCEngine(modelId, {
          initProgressCallback: (progress) => {
            if (!progress) {
              return;
            }
            const text = progress.text || "Loading model";
            setChatbotStatus(`Mode: ${text}`);
          },
        });
        break;
      } catch (error) {
        loadError = error;
      }
    }

    if (!loadedEngine) {
      throw loadError || new Error("Unable to initialize local model.");
    }

    llmState.engine = loadedEngine;
    llmState.ready = true;
    setChatbotStatus(`Mode: ${LOCAL_MODEL_NAME} + hybrid retrieval active.`);
    addChatMessage("bot", `${LOCAL_MODEL_NAME} is ready. I now answer with retrieval-augmented generation.`);
    return true;
  } catch (error) {
    console.error("Local model load failed:", error);
    const reason = String(error?.message || "Unknown model loading error");
    setChatbotStatus(`Mode: Retrieval-only. Reason: ${reason}`);
    addChatMessage(
      "bot",
      `I could not start ${LOCAL_MODEL_NAME}, so I switched to retrieval-only mode.\nReason: ${reason}\nTip: use latest Chrome/Edge, enable WebGPU, and run from http://localhost.`,
    );
    return false;
  } finally {
    llmState.loading = false;
  }
}

async function generateGroundedAnswer(query, context, onProgress) {
  if (typeof onProgress === "function") {
    onProgress("Understanding question and collecting relevant context...");
  }

  const systemPrompt = [
    "You are a concise assistant for a personal AI security research website.",
    "Use only the provided context.",
    "If information is missing, explicitly say so and suggest which file to update (content/site.yml, content/papers.yml, content/highlights.yml, or posts/*.md).",
    "Prefer short, factual answers with bullets when useful.",
  ].join("\n");

  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: `Question:\n${query}\n\nContext:\n${context}` },
  ];

  if (typeof onProgress === "function") {
    onProgress("Drafting answer...");
  }

  const completion = await llmState.engine.chat.completions.create({
    messages,
    temperature: 0.1,
    max_tokens: 140,
  });

  const answer = completion?.choices?.[0]?.message?.content;
  if (!answer || !String(answer).trim()) {
    throw new Error("Local model returned empty response");
  }

  if (typeof onProgress === "function") {
    onProgress("Finalizing response...");
  }

  return String(answer).trim();
}

async function answerWithRag(query, onProgress) {
  const deterministicAnswer = answerGeneral(query);
  if (deterministicAnswer && /You can reach|Scholar profile|GitHub:|Download CV/.test(deterministicAnswer)) {
    if (typeof onProgress === "function") {
      onProgress("Using direct site facts for a fast answer...");
    }
    return deterministicAnswer;
  }

  if (!llmState.ready || !llmState.engine) {
    if (typeof onProgress === "function") {
      onProgress("Local model unavailable, using retrieval-only response...");
    }
    return retrievalOnlyAnswer(query);
  }

  const context = buildHybridContext(query);

  try {
    const answer = await generateGroundedAnswer(query, context, onProgress);
    setChatbotStatus(`Mode: ${LOCAL_MODEL_NAME} + hybrid retrieval active.`);
    return answer;
  } catch (error) {
    console.error("RAG generation failed:", error);
    setChatbotStatus("Mode: Local generation failed, fallback to retrieval-only.");
    if (typeof onProgress === "function") {
      onProgress("Local generation failed, switching to retrieval-only response...");
    }
    return retrievalOnlyAnswer(query);
  }
}

function scoreByOverlap(queryTokens, text) {
  const haystack = text.toLowerCase();
  let score = 0;
  queryTokens.forEach((token) => {
    if (haystack.includes(token)) {
      score += 1;
    }
  });
  return score;
}

function answerFromPapers(queryTokens) {
  const ranked = chatbotStore.papers
    .map((paper) => {
      const body = `${paper.meta || ""} ${paper.title || ""} ${paper.authors || ""}`;
      return { paper, score: scoreByOverlap(queryTokens, body) };
    })
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, 3);

  if (ranked.length === 0) {
    return "I could not find a matching paper yet. Try keywords like CCS, PETs, Mario, or LoRA.";
  }

  const lines = ranked.map((item) => `• ${item.paper.title} (${item.paper.meta})`);
  return `Top matching publications:\n${lines.join("\n")}`;
}

function answerFromPosts(queryTokens) {
  const ranked = chatbotStore.posts
    .map((post) => {
      const body = `${post.title || ""} ${post.summary || ""} ${post.date || ""}`;
      return { post, score: scoreByOverlap(queryTokens, body) };
    })
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, 3);

  if (ranked.length === 0) {
    return "No matching blog post found right now. You can still browse the Threat Lab Notes section.";
  }

  const lines = ranked.map((item) => `• ${item.post.title} (${item.post.date || "Undated"})`);
  return `Closest blog posts:\n${lines.join("\n")}`;
}

function answerGeneral(query) {
  const lowerQuery = query.toLowerCase();
  const tokens = tokenize(lowerQuery);

  if (/(email|contact|reach)/.test(lowerQuery)) {
    const email = chatbotStore.site?.email || contactEmail?.textContent || "not listed";
    return `You can reach Dr. Nguyen at ${email}.`;
  }

  if (/(scholar|google scholar|citation)/.test(lowerQuery)) {
    const scholar = chatbotStore.site?.scholar?.url || scholarLink?.getAttribute("href") || "#";
    return `Scholar profile: ${scholar}`;
  }

  if (/(github|repo|code)/.test(lowerQuery)) {
    const github = chatbotStore.site?.github?.url || githubLink?.getAttribute("href") || "#";
    return `GitHub: ${github}`;
  }

  if (/(cv|resume)/.test(lowerQuery)) {
    return "Use the ‘Download CV’ button in the CV section to get the latest PDF.";
  }

  if (/(paper|publication|research)/.test(lowerQuery)) {
    return answerFromPapers(tokens);
  }

  if (/(blog|post|article|write)/.test(lowerQuery)) {
    return answerFromPosts(tokens);
  }

  if (tokens.length > 0) {
    const paperAnswer = answerFromPapers(tokens);
    if (!paperAnswer.startsWith("I could not find")) {
      return paperAnswer;
    }

    const postAnswer = answerFromPosts(tokens);
    if (!postAnswer.startsWith("No matching")) {
      return postAnswer;
    }
  }

  const summary = chatbotStore.site?.summary || "AI security and privacy-preserving systems research.";
  return `I am a local site assistant. Ask me about papers, posts, CV, or contact. Profile summary: ${summary}`;
}

chatbotToggle?.addEventListener("click", () => {
  if (!chatbotPanel) {
    return;
  }

  const willOpen = chatbotPanel.classList.contains("hidden");
  chatbotPanel.classList.toggle("hidden", !willOpen);
  chatbotToggle.setAttribute("aria-expanded", String(willOpen));
  if (willOpen) {
    chatbotInput?.focus();
  }
});

chatbotClose?.addEventListener("click", () => {
  chatbotPanel?.classList.add("hidden");
  chatbotToggle?.setAttribute("aria-expanded", "false");
});

chatbotLoadModel?.addEventListener("click", async () => {
  await loadLocalModel();
});

chatbotForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = chatbotInput?.value?.trim();
  if (!query) {
    return;
  }

  addChatMessage("user", query);
  chatbotInput.value = "";
  const progressNode = addChatMessage("bot", "Thinking...");

  const response = await answerWithRag(query, (progressText) => {
    if (progressNode) {
      progressNode.textContent = progressText;
    }
  });

  if (progressNode) {
    progressNode.textContent = "Finalizing response...";
  }

  const streamedNode = addChatMessage("bot", "");
  await streamTextToMessageNode(streamedNode, response, { chunkSize: 3, delayMs: 14 });

  if (progressNode) {
    progressNode.remove();
  }
});

addChatMessage(
  "bot",
  "Hi, I run fully in your browser with BM25 retrieval. Click ‘Load Qwen 1.5B (q4)’ to enable local RAG generation.",
);
