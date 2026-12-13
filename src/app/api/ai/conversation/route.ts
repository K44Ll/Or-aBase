import { getSession } from "@/lib/session";
import { deleteConversation, getConversationWithMessages } from "@/server/ai";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET() {
  const session = await getSession();
  if (!session?.user) return Response.json({ error: "Não autorizado." }, { status: 401 });

  const { conversation, messages } = await getConversationWithMessages(session.user.id);
  return Response.json({ conversation, messages }, { headers: NO_STORE });
}

export async function DELETE() {
  const session = await getSession();
  if (!session?.user) return Response.json({ error: "Não autorizado." }, { status: 401 });

  await deleteConversation(session.user.id);
  return Response.json({ ok: true });
}
