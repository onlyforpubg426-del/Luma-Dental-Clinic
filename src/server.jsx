import { renderToString } from "react-dom/server";
import App from "./App";
const pages = import.meta.glob("./pages/*.jsx", { eager: true });
export const render = (route) =>
  renderToString(
    <App
      route={route}
      Page={pages["./pages/" + route.page + ".jsx"].default}
    />,
  );
