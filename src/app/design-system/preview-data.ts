// Content of the dev-only design-system preview. Hex values must match src/styles/tokens.css (tested).

export const colours = [
  { token: "midnight", name: "Midnight Navy", hex: "#101B2D", use: "Hero, major dark sections, final CTA" },
  { token: "deep-navy", name: "Deep Navy", hex: "#1E3450", use: "Footer, secondary dark sections" },
  { token: "gold", name: "Champagne Gold", hex: "#C5A46D", use: "Accents, primary buttons (navy text). Never text on light" },
  { token: "gold-dark", name: "Dark Gold", hex: "#8A672D", use: "Gold text on white / ivory" },
  { token: "ivory", name: "Warm Ivory", hex: "#F5F1E9", use: "Editorial / alternate light sections" },
  { token: "white", name: "Pure White", hex: "#FFFFFF", use: "Clean content areas" },
  { token: "slate", name: "Slate Grey", hex: "#697386", use: "Borders, icons, secondary text on white" },
  { token: "slate-on-light", name: "Slate text on ivory", hex: "#636C7E", use: "Secondary text on ivory (4.7:1)" },
  { token: "slate-on-dark", name: "Slate text on navy", hex: "#AEB5C2", use: "Secondary text on navy (6.1:1+)" },
  { token: "error", name: "Error", hex: "#B42318", use: "Form errors on white / ivory, always with text and icon" },
  { token: "error-on-dark", name: "Error on navy", hex: "#F4A49A", use: "Form errors on navy surfaces" },
] as const;

export const typeScale = [
  { className: "text-hero", label: "Hero H1 · 64 / 40px", tag: "p" },
  { className: "text-page", label: "Page H1 · 52 / 36px", tag: "p" },
  { className: "text-section", label: "H2 · 42 / 30px", tag: "p" },
  { className: "text-h3", label: "H3 · 30 / 24px", tag: "p" },
  { className: "text-h4", label: "H4 · 22 / 20px", tag: "p" },
] as const;

export const bodyScale = [
  { className: "text-body-lg", label: "Body large · 18 / 17px" },
  { className: "text-body", label: "Body · 16px" },
  { className: "text-small", label: "Small · 14px" },
  { className: "text-label uppercase", label: "Label · 12px" },
] as const;

export const radii = [
  { className: "rounded-control", label: "Control · 8px (buttons, inputs)" },
  { className: "rounded-card", label: "Card · 12px" },
  { className: "rounded-feature", label: "Featured card / modal · 16px" },
] as const;

export const shadows = [
  { className: "shadow-card", label: "Card" },
  { className: "shadow-raised", label: "Raised" },
] as const;
