import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const FONT_FAMILY = "MontserratBG";

let loaded: Promise<unknown> | null = null;

export const ensureFonts = () => {
  if (!loaded) {
    loaded = Promise.all([
      loadFont({
        family: FONT_FAMILY,
        url: staticFile("fonts/Montserrat-SemiBold.ttf"),
        weight: "600",
        format: "truetype",
      }),
      loadFont({
        family: FONT_FAMILY,
        url: staticFile("fonts/Montserrat-Bold.ttf"),
        weight: "700",
        format: "truetype",
      }),
      loadFont({
        family: FONT_FAMILY,
        url: staticFile("fonts/Montserrat-ExtraBold.ttf"),
        weight: "800",
        format: "truetype",
      }),
    ]);
  }
  return loaded;
};
