import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { MemoryEditor } from "@/components/memory-editor";
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => vi.fn() }));
vi.mock("@/lib/memories.functions", () => ({ saveMemory: vi.fn() }));
afterEach(cleanup);
beforeAll(() => {
  vi.stubGlobal("ResizeObserver", class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
});
describe("Memory approval applies to the reviewed content", () => {
  it("revokes permission when the user changes the detail", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryEditor
          initial={{ content: "My name is Kavya", category: "name", sensitive: false }}
          onClose={() => {}}
        />
      </QueryClientProvider>,
    );
    const permission = screen.getByRole("checkbox", { name: "याद रखने की अनुमति", exact: true });
    fireEvent.click(permission);
    expect(permission).toBeChecked();
    fireEvent.change(screen.getByRole("textbox", { name: "याद रखने की बात" }), {
      target: { value: "My name is Meera" },
    });
    expect(permission).not.toBeChecked();
  });
  it("editing an existing sensitive memory requires fresh separate consent", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryEditor
          initial={{
            id: "bc8f19b2-0279-4c0d-944e-6351679b8591",
            content: "Private detail",
            category: "detail",
            sensitive: true,
          }}
          onClose={() => {}}
        />
      </QueryClientProvider>,
    );
    expect(
      screen.getByRole("checkbox", { name: "याद रखने की अनुमति", exact: true }),
    ).not.toBeChecked();
    expect(
      screen.getByRole("checkbox", { name: "संवेदनशील जानकारी की अनुमति", exact: true }),
    ).not.toBeChecked();
  });
});
