
  import { createRoot } from "react-dom/client";
  import App from "./app/App.tsx";
  import "./styles/index.css";
  import { initTheme } from "./app/utils/useTheme";

  // Apply saved theme before React renders to prevent white flash
  initTheme();

  createRoot(document.getElementById("root")!).render(<App />);