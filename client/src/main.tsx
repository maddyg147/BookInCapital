import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./styles/ios-tap-fix.css"; // Import iOS tap highlight fix
import "./styles/search-bar.css"; // Import search bar styles

createRoot(document.getElementById("root")!).render(<App />);
