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
    .replace("<!--app-->", () => body.slice(preload.length));
  fs.mkdirSync("dist" + path, { recursive: true });
  fs.writeFileSync("dist" + path + "index.html", html);
}
console.log("Prerendered", Object.keys(routes).length, "pages");
