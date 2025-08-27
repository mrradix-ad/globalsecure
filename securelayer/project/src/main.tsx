import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import emailjs from "emailjs-com";

// Initialize EmailJS
emailjs.init("UN4PhJ5UjnLfzeDeq");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
