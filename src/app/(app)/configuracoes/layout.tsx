import { PageHeader } from "@/components/app-shell/page-header";
import { SettingsTabs } from "@/components/settings/settings-tabs";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <PageHeader title="Configurações" description="Conta, empresa, aparência e plano." />
      <div className="flex flex-1 flex-col gap-4 px-5 pb-10 md:px-8">
        <SettingsTabs />
        {children}
      </div>
    </div>
  );
}
