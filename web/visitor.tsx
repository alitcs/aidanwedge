import { hydrateRoot } from "react-dom/client"
import Public from "./Public"
import "./style.css"
history.scrollRestoration = "manual"
hydrateRoot(
  document.getElementById("root")!,
  <Public {...JSON.parse(document.getElementById("page")!.textContent!)} />,
)
