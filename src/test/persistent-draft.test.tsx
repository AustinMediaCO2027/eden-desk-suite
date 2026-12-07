import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { documentDraftKey, usePersistentDraft } from "@/hooks/usePersistentDraft";

interface ExampleDraft {
  client: string;
  amount: number;
}

describe("unfinished document recovery", () => {
  beforeEach(() => window.localStorage.clear());

  it("restores an unfinished invoice after the page remounts", () => {
    const first = renderHook(() => usePersistentDraft<ExampleDraft>("invoice", "owner-1", "company-1"));
    act(() => first.result.current[1]({ client: "Acme Security", amount: 1250 }));
    first.unmount();

    const reopened = renderHook(() => usePersistentDraft<ExampleDraft>("invoice", "owner-1", "company-1"));
    expect(reopened.result.current[0]).toEqual({ client: "Acme Security", amount: 1250 });
  });

  it("keeps KZN and Z Boyz drafts separate", () => {
    const kzn = renderHook(() => usePersistentDraft<ExampleDraft>("invoice", "owner-1", "kzn"));
    act(() => kzn.result.current[1]({ client: "KZN Client", amount: 100 }));
    kzn.unmount();

    const zBoyz = renderHook(() => usePersistentDraft<ExampleDraft>("invoice", "owner-1", "z-boyz"));
    expect(zBoyz.result.current[0]).toBeNull();
    act(() => zBoyz.result.current[1]({ client: "Z Boyz Client", amount: 200 }));

    expect(JSON.parse(window.localStorage.getItem(documentDraftKey("invoice", "owner-1", "kzn"))!)).toEqual({ client: "KZN Client", amount: 100 });
    expect(JSON.parse(window.localStorage.getItem(documentDraftKey("invoice", "owner-1", "z-boyz"))!)).toEqual({ client: "Z Boyz Client", amount: 200 });
  });

  it("keeps two authorised owners' drafts separate", () => {
    const firstOwner = renderHook(() => usePersistentDraft<ExampleDraft>("quote", "owner-1", "company-1"));
    act(() => firstOwner.result.current[1]({ client: "First Owner Client", amount: 300 }));
    firstOwner.unmount();

    const secondOwner = renderHook(() => usePersistentDraft<ExampleDraft>("quote", "owner-2", "company-1"));
    expect(secondOwner.result.current[0]).toBeNull();
  });

  it("does not restore a draft after it is deliberately cleared", () => {
    const form = renderHook(() => usePersistentDraft<ExampleDraft>("letterhead", "owner-1", "company-1"));
    act(() => form.result.current[1]({ client: "Recipient", amount: 0 }));
    act(() => form.result.current[2]());
    form.unmount();

    const reopened = renderHook(() => usePersistentDraft<ExampleDraft>("letterhead", "owner-1", "company-1"));
    expect(reopened.result.current[0]).toBeNull();
  });

  it("restores purchase orders without affecting other document types", () => {
    const purchaseOrder = renderHook(() => usePersistentDraft<ExampleDraft>("purchase-order", "owner-1", "company-1"));
    act(() => purchaseOrder.result.current[1]({ client: "Supplier", amount: 450 }));
    purchaseOrder.unmount();

    const reopened = renderHook(() => usePersistentDraft<ExampleDraft>("purchase-order", "owner-1", "company-1"));
    const quote = renderHook(() => usePersistentDraft<ExampleDraft>("quote", "owner-1", "company-1"));
    expect(reopened.result.current[0]).toEqual({ client: "Supplier", amount: 450 });
    expect(quote.result.current[0]).toBeNull();
  });
});
