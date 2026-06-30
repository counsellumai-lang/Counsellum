import { dark } from "@clerk/themes";

// Counsellum dark theme for Clerk's hosted UI (sign-in/up + user menu).
// Text colours are set explicitly as plain strings — this Clerk version reads
// the new variable names (colorForeground/colorMutedForeground/…), and plain
// strings survive the server→client boundary even if baseTheme is dropped.
// Legacy names (colorText/…) are set too, so it's correct on either naming.
export const clerkAppearance = {
  baseTheme: dark,
  variables: {
    colorPrimary: "#c6a45c",
    colorBackground: "#16161a",

    // Primary text
    colorForeground: "#ede7d9",
    colorText: "#ede7d9",

    // Secondary / muted text
    colorMutedForeground: "#b4aea2",
    colorTextSecondary: "#b4aea2",

    // Text on the gold primary button (ink)
    colorPrimaryForeground: "#0e0e0f",
    colorTextOnPrimaryBackground: "#0e0e0f",

    // Inputs — dark field, cream text
    colorInput: "#0e0e0f",
    colorInputBackground: "#0e0e0f",
    colorInputForeground: "#ede7d9",
    colorInputText: "#ede7d9",

    colorNeutral: "#ede7d9",
    colorBorder: "#2a2a2f",
    borderRadius: "5px",
  },
};
