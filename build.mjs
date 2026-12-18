// Rebuilds README.md from the public Thank Me Later list. No dependencies.
import { writeFileSync, readFileSync, existsSync } from "node:fs";

const { links, total, site } = await (await fetch("https://thankmelater.gg/api/list")).json();
if (!Array.isArray(links) || links.length < 50) throw new Error("List looks wrong, not rebuilding.");

const ORDER = ["AI & Agents", "Dev Tools", "Design & Creative", "Learning & Research", "Marketing & Growth", "Productivity & Utilities", "Crypto & Web3"];
const clean = (s) => String(s).replace(/[\[\]|]/g, " ").replace(/\s+/g, " ").trim();
const short = (t) => clean(t).split(/ - | \| |: | · /)[0];
// GitHub's own heading anchors: lowercase, drop punctuation, each space becomes a hyphen ("AI & Agents" -> "ai--agents").
const anchor = (c) => c.toLowerCase().replace(/[^a-z0-9 -]/g, "").replace(/ /g, "-");
const cats = [...ORDER, ...new Set(links.map((l) => l.category).filter((c) => !ORDER.includes(c)))].filter((c) => links.some((l) => l.category === c));

const body = cats
  .map((c) => {
    const rows = links.filter((l) => l.category === c);
    return `## ${c}\n\n${rows.map((l) => `- [${short(l.title)}](${l.url}) - ${clean(l.summary).replace(/\.$/, "")}. Shared by [${l.shared_by.replace(/^@/, "")}](https://x.com/${l.shared_by.replace(/^@/, "")}) on X.`).join("\n")}\n`;
  })
  .join("\n");

const head = `# Useful links from X

${total} useful websites and tools that people on X recommended, usually in posts that end with "thank me later". Every link is opened to check it is live, sorted into a category and explained in one plain line. Nobody can pay to be listed.

This file is rebuilt every day from [thankmelater.gg](${site}), where you can search, filter by "no sign-up", "open source" or "students", and save links into your own topics. It is free and needs no account.

**Contents:** ${cats.map((c) => `[${c}](#${anchor(c)})`).join(" · ")}

Found a link worth adding, or a dead one? [Send it here](${site}/submit) or open an issue.
`;
const foot = `\n## About\n\nMost links are free or have a free tier; some are paid, and the description says so where we know. Order within a category is by how many people bookmarked the original post. Each link credits the person who shared it. [How links get in](${site}/about).\n`;
const next = `${head}\n${body}${foot}`;
if (existsSync("README.md") && readFileSync("README.md", "utf8") === next) console.log("No change.");
else {
  writeFileSync("README.md", next);
  console.log(`README rebuilt with ${total} links.`);
}
