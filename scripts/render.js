import fs from "node:fs";
import { render } from "../.ssr/server.js";
import { routes } from "../src/data/routes.js";
const shell = fs.readFileSync("dist/index.html", "utf8");
const manifest = JSON.parse(
  fs.readFileSync("dist/.vite/manifest.json", "utf8"),
);
function pageHints(page) {
  const seen = new Set();
  function links(key) {
    if (seen.has(key)) return "";
    seen.add(key);
    const chunk = manifest[key];
    if (!chunk) return "";
    return [
      ...(chunk.css || []).map(
        (file) => '<link rel="stylesheet" href="/' + file + '">',
      ),
      '<link rel="modulepreload" fetchpriority="high" crossorigin href="/' +
        chunk.file +
        '">',
      ...(chunk.imports || []).map(links),
    ].join("");
  }
  return page === "Home"
    ? links("src/home.jsx")
    : links("index.html") + links("src/pages/" + page + ".jsx");
}
// Ship the landing styles with the first response, before rendering the hero.
const landing = shell
  .replace(manifest["index.html"].file, manifest["src/home.jsx"].file)
  .replace(
    /<link rel="stylesheet" href="(\/[^"]+\.css)">/g,
    (_, file) =>
      "<style>" + fs.readFileSync("dist" + file, "utf8") + "</style>",
  );
const origin = "https://luma-dental-clinic-lemon.vercel.app";
function shareTags(path, route) {
  const fields = {
    "og:type": "website",
    "og:site_name": "Luma Dental",
    "og:url": origin + path,
    "og:title": route.title,
    "og:description": route.description,
    "og:image": origin + "/assets/detail.jpg",
    "og:image:type": "image/jpeg",
    "og:image:width": "1280",
    "og:image:height": "720",
    "og:image:alt":
      "Miniature dentists caring for a giant tooth at Luma Dental",
    "twitter:card": "summary_large_image",
    "twitter:image": origin + "/assets/detail.jpg",
  };
  return Object.entries(fields)
    .map(([key, value]) => {
      const attribute = key.startsWith("og:") ? "property" : "name";
      const text = value
        .replaceAll("&", "&amp;")
        .replaceAll('"', "&quot;")
        .replaceAll("<", "&lt;");
      return `<meta ${attribute}="${key}" content="${text}">`;
    })
    .join("\n  ");
}
for (const [path, route] of Object.entries(routes)) {
  let body = render(route);
  const preload = body.match(/^(?:<link [^>]+>)+/)?.[0] || "";
  const poster =
    path === "/"
      ? '<link rel="preload" as="image" href="/assets/detail.jpg" fetchpriority="high">'
      : "";
  const motion =
    path === "/"
      ? '<link rel="preload" fetchpriority="low" as="script" crossorigin media="(prefers-reduced-motion: no-preference)" href="/' +
        manifest["src/features/motion.js"].file +
        '">'
      : "";
  const html = (path === "/" ? landing : shell)
    .replace(
      '<link rel="icon"',
      pageHints(route.page) + poster + '<link rel="icon"',
    )
    .replace("</head>", motion + preload + "</head>")
    .replace(
      "<body>",
      path === "/" ? "<body>" : '<body class="inside" id="home">',
    )
    .replace(/<title>.*?<\/title>/, "<title>" + route.title + "</title>")
    .replace(
      /name="description" content="[^"]*"/,
      'name="description" content="' + route.description + '"',
    )
    .replace("</title>", () => "</title>\n  " + shareTags(path, route))
    .replace("<!--app-->", () => body.slice(preload.length));
  fs.mkdirSync("dist" + path, { recursive: true });
  fs.writeFileSync("dist" + path + "index.html", html);
}
console.log("Prerendered", Object.keys(routes).length, "pages");
