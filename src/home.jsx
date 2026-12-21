import { hydrateRoot } from "react-dom/client";
import App from "./App";
import Home from "./pages/Home";
import { routes } from "./data/routes";

hydrateRoot(
  document.getElementById("root"),
  <App route={routes["/"]} Page={Home} />,
);
