import { ThemePicker } from "@/components/settings/theme-picker";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DEFAULT_THEME, isThemeId, THEME_COOKIE } from "@/lib/themes";
import { cookies } from "next/headers";

export const metadata = { title: "Aparência" };

// Authenticated pages read the session and block on purpose.
export const instant = false;

export default async function AppearanceSettingsPage() {
  const cookieStore = await cookies();
  const cookieTheme = cookieStore.get(THEME_COOKIE)?.value;
  const currentTheme = isThemeId(cookieTheme) ? cookieTheme : DEFAULT_THEME;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tema da interface</CardTitle>
        <CardDescription>
          Dez temas completos. A escolha vale só para você e é aplicada imediatamente, sem
          recarregar a página.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-3">
        <ThemePicker initialTheme={currentTheme} />
        <p className="mt-4 text-[11px] leading-relaxed text-subtle">
          O tema altera a interface do sistema, mas não os PDFs dos orçamentos: os documentos
          comerciais têm identidade própria, pensada para impressão e legibilidade.
        </p>
      </CardContent>
    </Card>
  );
}
