import { promises as fs } from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const postsDir = path.join(rootDir, "posts");
const outputFile = path.join(postsDir, "index.json");

function pickSummary(lines) {
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      continue;
    }
    if (line.startsWith("#") || line.startsWith("-") || line.startsWith("*")) {
      continue;
    }
    if (/^[a-zA-Z0-9_-]+:\s*/.test(line)) {
      continue;
    }
    return line.replace(/[`*_>#]/g, "").trim();
  }
  return "No summary available.";
}

function parsePost(text, fileName, mtime) {
  const lines = text.replace(/\r/g, "").split("\n");

  let title = fileName.replace(/\.md$/i, "").replaceAll("-", " ");
  let date = mtime.toISOString().slice(0, 10);

  const titleLine = lines.find((line) => line.trim().startsWith("# "));
  if (titleLine) {
    title = titleLine.trim().slice(2).trim();
  }

  const frontmatterDate = lines.find((line) => /^date:\s*/i.test(line.trim()));
  if (frontmatterDate) {
    const parsedDate = frontmatterDate.split(":").slice(1).join(":").trim();
    if (parsedDate) {
      date = parsedDate;
    }
  }

  return {
    title,
    date,
    summary: pickSummary(lines),
    file: fileName,
  };
}

async function buildIndex() {
  await fs.mkdir(postsDir, { recursive: true });

  const entries = await fs.readdir(postsDir, { withFileTypes: true });
  const markdownFiles = entries
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".md"))
    .map((entry) => entry.name)
    .sort();

  const posts = [];
  for (const fileName of markdownFiles) {
    const filePath = path.join(postsDir, fileName);
    const [text, stat] = await Promise.all([
      fs.readFile(filePath, "utf8"),
      fs.stat(filePath),
    ]);
    posts.push(parsePost(text, fileName, stat.mtime));
  }

  posts.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  await fs.writeFile(outputFile, `${JSON.stringify(posts, null, 2)}\n`, "utf8");

  console.log(`Generated posts index with ${posts.length} post(s): ${outputFile}`);
}

buildIndex().catch((error) => {
  console.error(error);
  process.exit(1);
});
