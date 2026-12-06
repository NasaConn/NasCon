import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getMessages, getThreadInfo } from "@/actions/message";
import { ConversationView } from "./conversation-view";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ threadId: string }>;
}): Promise<Metadata> {
  const { threadId } = await params;
  const info = await getThreadInfo(threadId);
  if (!info?.otherProfile) return { title: "Conversation" };
  return { title: `${info.otherProfile.displayName}` };
}

export default async function ThreadPage({
  params,
}: {
  params: Promise<{ threadId: string }>;
}) {
  const { threadId } = await params;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const [info, { messages, hasMore }] = await Promise.all([
    getThreadInfo(threadId),
    getMessages(threadId, 50),
  ]);

  if (!info) notFound();

  return (
    <ConversationView
      threadId={threadId}
      viewerId={user.id}
      initialMessages={messages}
      hasMoreHistory={hasMore}
      threadInfo={info}
    />
  );
}
