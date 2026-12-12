import { BusinessProfileForm } from "@/components/settings/business-profile-form";
import { requireUser } from "@/lib/session";
import { getOrCreateBusinessProfile } from "@/server/profile";

export const metadata = { title: "Empresa" };

// Authenticated pages read the session and block on purpose.
export const instant = false;

export default async function BusinessSettingsPage() {
  const user = await requireUser();
  const profile = await getOrCreateBusinessProfile(user.id);

  return (
    <BusinessProfileForm
      initial={{
        legalName: profile.legalName ?? "",
        tradeName: profile.tradeName ?? "",
        email: profile.email ?? "",
        phone: profile.phone ?? "",
        address: profile.address ?? "",
        document: profile.document ?? "",
        defaultValidityDays: profile.defaultValidityDays,
        defaultNotes: profile.defaultNotes ?? "",
        defaultTerms: profile.defaultTerms ?? "",
      }}
    />
  );
}
