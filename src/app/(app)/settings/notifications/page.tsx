import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getMySettings } from "@/actions/settings";
import { NotificationsClient } from "./notifications-client";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Notification settings" };

export default async function NotificationsPage() {
  const settings = await getMySettings();
  if (!settings) redirect("/sign-in");

  return (
    <Container size="narrow" className="py-6">
      <PageHeader
        title="Notifications"
        description="Choose how we reach you."
      />
      <NotificationsClient initial={settings} />
    </Container>
  );
}
