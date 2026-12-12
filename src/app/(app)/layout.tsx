import { AppShell } from "@/components/app-shell/app-shell";
import { requireUser } from "@/lib/session";

// The authenticated shell depends on the session, which is request data.
// Navigating into the app is allowed to block on the server.
export const instant = false;

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return <AppShell user={{ name: user.name, email: user.email }}>{children}</AppShell>;
}
