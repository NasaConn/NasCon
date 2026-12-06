import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getMySettings } from "@/actions/settings";
import { getMyBlockedUsers } from "@/actions/safety";
import { PrivacyClient } from "./privacy-client";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Privacy settings" };

export default async function PrivacySettingsPage() {
  const settings = await getMySettings();
  if (!settings) redirect("/sign-in");

  const blocked = await getMyBlockedUsers();

  return (
    <Container size="narrow" className="py-6">
      <PageHeader
        title="Privacy"
        description="Control who sees you and who can reach you."
      />
      <PrivacyClient initial={settings} blocked={blocked} />
    </Container>
  );
}
