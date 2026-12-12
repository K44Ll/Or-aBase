import { redirect } from "next/navigation";

// Authenticated pages read the session and block on purpose.
export const instant = false;

export default function SettingsIndexPage() {
  redirect("/configuracoes/perfil");
}
