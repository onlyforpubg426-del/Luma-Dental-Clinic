import { hydrateRoot, createRoot } from "react-dom/client";
import { routes } from "./data/routes";
import App from "./App";
const pages = import.meta.glob("./pages/*.jsx");
async function start() {
  const path = location.pathname
    .replace(/index\.html$/, "")
    .replace(/\/?$/, "/");
  const route = routes[path],
    el = document.getElementById("root");
  if (!route) {
    el.textContent = "Page not found";
    return;
  }
  const { default: Page } = await pages["./pages/" + route.page + ".jsx"]();
  const app = <App route={route} Page={Page} />;
  if (el.firstElementChild) hydrateRoot(el, app);
  else {
    document.title = route.title;
    document.querySelector("meta[name=description]").content =
      route.description;
    if (path !== "/") {
      document.body.classList.add("inside");
      document.body.id = "home";
    }
    createRoot(el).render(app);
  }
}
start();
