import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceManager } from "@/components/workspace-manager";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/tasks")({
  head: () =>
    pageHead("मेरे काम", "BK RIYA के साथ निजी काम, नोट्स, दैनिक लक्ष्य और साप्ताहिक प्रगति।"),
  component: WorkspaceManager,
});
