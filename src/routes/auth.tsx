import { createFileRoute } from "@tanstack/react-router";
import { AuthPanel } from "@/components/auth-panel";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/auth")({
  head: () =>
    pageHead("निजी खाता", "BK RIYA में सुरक्षित लॉगिन करें और अपने निजी काम तथा पसंद बचाएँ।"),
  component: AuthPanel,
});
