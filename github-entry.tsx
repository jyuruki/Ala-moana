import React from "react";
import { createRoot } from "react-dom/client";
import AlaMoanaExperience from "./components/AlaMoanaExperience";
import "./app/globals.css";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AlaMoanaExperience />
  </React.StrictMode>,
);
