import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AssistantChat } from "@/components/ai/AssistantChat";

export const Route = createFileRoute("/assistente/$threadId")({
  component: ThreadPage,
});

function ThreadPage() {
  const { threadId } = Route.useParams();
  const navigate = useNavigate();
  return (
    <AssistantChat
      threadId={threadId}
      onChangeThread={(id) =>
        navigate({ to: "/assistente/$threadId", params: { threadId: id } })
      }
    />
  );
}
