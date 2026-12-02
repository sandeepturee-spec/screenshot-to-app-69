import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/dashboard";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "आपकी निजी AI साथी",
      "BK RIYA — Mr Badal की हिंदी AI साथी, बातचीत, निजी काम और BK Brand का अपना स्पेस।",
    ),
  component: Dashboard,
});
