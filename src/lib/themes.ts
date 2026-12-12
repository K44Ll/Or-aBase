export const THEME_COOKIE = "ob_theme";
export const THEME_STORAGE_KEY = "orcabase:theme";

export const THEMES = [
  {
    id: "light",
    name: "Light",
    description: "Claro e limpo, para uso diurno.",
  },
  {
    id: "dark",
    name: "Dark",
    description: "Verde profundo sobre carvão. O tema padrão.",
  },
  {
    id: "white-green",
    name: "White / Green",
    description: "Branco com verde de destaque.",
  },
  {
    id: "black-green",
    name: "Black / Green",
    description: "Preto e verde, tecnológico.",
  },
  {
    id: "black-green-neon",
    name: "Black / Green Neon",
    description: "Verde neon com brilho discreto.",
  },
  {
    id: "neon-light",
    name: "Neon Light",
    description: "Base clara com acentos vibrantes.",
  },
  {
    id: "tokyo-night",
    name: "Tokyo Night",
    description: "Azul-marinho, roxo e ciano noturnos.",
  },
  {
    id: "hawaii-ii",
    name: "Hawaii Part II",
    description: "Roxo profundo, dourado e lavanda.",
  },
  {
    id: "full-black",
    name: "Full Black",
    description: "Preto absoluto e minimalismo extremo.",
  },
  {
    id: "bw",
    name: "B / W",
    description: "Monocromático, preto e branco.",
  },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const DEFAULT_THEME: ThemeId = "dark";

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === "string" && THEMES.some((theme) => theme.id === value);
}
