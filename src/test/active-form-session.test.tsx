import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ProtectedRoute } from "@/components/ProtectedRoute";

const authState = {
  user: { id: "owner-1" } as { id: string } | null,
  loading: false,
  signOut: vi.fn(),
};

const companyState = {
  selectedCompany: { id: "company-1", user_id: "owner-1" } as { id: string; user_id: string } | null,
  loading: false,
  isOwner: true,
};

vi.mock("@/hooks/useAuth", () => ({ useAuth: () => authState }));
vi.mock("@/hooks/useCompany", () => ({ useCompany: () => companyState }));

const renderActiveForm = () => render(
  <MemoryRouter>
    <ProtectedRoute>
      <div>Active invoice form</div>
    </ProtectedRoute>
  </MemoryRouter>,
);

describe("active forms during session refreshes", () => {
  it("keeps the current owner's active form mounted during a background company refresh", () => {
    authState.user = { id: "owner-1" };
    authState.loading = false;
    companyState.selectedCompany = { id: "company-1", user_id: "owner-1" };
    companyState.loading = true;
    companyState.isOwner = true;

    renderActiveForm();

    expect(screen.getByText("Active invoice form")).toBeInTheDocument();
  });

  it("never exposes a previous owner's company while another account is loading", () => {
    authState.user = { id: "owner-2" };
    authState.loading = false;
    companyState.selectedCompany = { id: "company-1", user_id: "owner-1" };
    companyState.loading = true;
    companyState.isOwner = true;

    renderActiveForm();

    expect(screen.queryByText("Active invoice form")).not.toBeInTheDocument();
  });
});
