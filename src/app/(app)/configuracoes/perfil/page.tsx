import { ProfileForm } from "@/components/settings/profile-form";
import { PasswordForm } from "@/components/settings/password-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Perfil" };

// Authenticated pages read the session and block on purpose.
export const instant = false;

export default async function ProfileSettingsPage() {
  const user = await requireUser();

  return (
    <div className="flex flex-col gap-4">
      <ProfileForm initialName={user.name} />

      <Card>
        <CardHeader>
          <CardTitle>E-mail</CardTitle>
          <CardDescription>O e-mail de acesso à sua conta.</CardDescription>
        </CardHeader>
        <CardContent className="pt-3">
          <p className="text-sm text-foreground">{user.email}</p>
          <p className="mt-1 text-[11px] text-subtle">
            A alteração de e-mail exige verificação e estará disponível em breve.
          </p>
        </CardContent>
      </Card>

      <PasswordForm />
    </div>
  );
}
