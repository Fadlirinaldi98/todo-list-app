import { loadFont } from "@remotion/fonts";
import { staticFile, delayRender, continueRender } from "remotion";

// Load local Montserrat faces (deterministic, offline).
// Module-level delayRender: frames wait until both faces are ready.
const handle = delayRender("Loading Montserrat fonts");

Promise.all([
  loadFont({
    family: "Montserrat",
    url: staticFile("fonts/Montserrat-ExtraBold.ttf"),
    format: "truetype",
    weight: "800",
  }),
  loadFont({
    family: "Montserrat",
    url: staticFile("fonts/Montserrat-SemiBold.ttf"),
    format: "truetype",
    weight: "600",
  }),
  loadFont({
    family: "Montserrat",
    url: staticFile("fonts/Montserrat-Bold.ttf"),
    format: "truetype",
    weight: "700",
  }),
])
  .then(() => continueRender(handle))
  .catch((err) => {
    console.error("Font loading failed:", err);
    continueRender(handle);
  });

export const FONT = "Montserrat";
