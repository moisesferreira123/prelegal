import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NdaCreator } from "@/components/NdaCreator";
import type { NdaFormData } from "@/lib/nda-types";
import { saveNdaDraft } from "@/lib/storage";

const downloadNdaPdf = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
vi.mock("@/lib/pdf", () => ({ downloadNdaPdf }));

function completeForm(): NdaFormData {
  return {
    purpose: "Evaluating a business relationship",
    effectiveDate: "2026-12-18",
    mndaTermType: "expires",
    mndaTermYears: "1",
    confidentialityType: "years",
    confidentialityYears: "1",
    governingLaw: "Delaware",
    jurisdiction: "New Castle, DE",
    modifications: "",
    party1: {
      signature: "Alice",
      printName: "Alice Smith",
      title: "CEO",
      company: "Acme Inc.",
      noticeAddress: "alice@acme.test",
      date: "2026-12-18",
    },
    party2: {
      signature: "Bob",
      printName: "Bob Jones",
      title: "CTO",
      company: "Beta LLC",
      noticeAddress: "bob@beta.test",
      date: "2026-12-18",
    },
  };
}

async function fillRequiredFields(user: ReturnType<typeof userEvent.setup>) {
  const values: Array<[string, string]> = [
    ["Finalidade (Purpose)", "Evaluating a business relationship"],
    ["Lei aplicável (Governing Law)", "Delaware"],
    ["Jurisdição (Jurisdiction)", "New Castle, DE"],
    ["Assinatura (Parte 1)", "Alice"],
    ["Nome completo (Parte 1)", "Alice Smith"],
    ["Cargo (Parte 1)", "CEO"],
    ["Empresa (Parte 1)", "Acme Inc."],
    ["Endereço de notificação (Parte 1)", "alice@acme.test"],
    ["Assinatura (Parte 2)", "Bob"],
    ["Nome completo (Parte 2)", "Bob Jones"],
    ["Cargo (Parte 2)", "CTO"],
    ["Empresa (Parte 2)", "Beta LLC"],
    ["Endereço de notificação (Parte 2)", "bob@beta.test"],
  ];
  for (const [label, value] of values) {
    await user.clear(screen.getByLabelText(label));
    await user.type(screen.getByLabelText(label), value);
  }
}

describe("NdaCreator", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("renders the form in Portuguese and the live preview in English", () => {
    render(<NdaCreator />);

    expect(
      screen.getByRole("heading", { name: "Criador de NDA Mútuo" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Finalidade (Purpose)")).toBeInTheDocument();
    expect(screen.getByLabelText("Lei aplicável (Governing Law)")).toBeInTheDocument();

    const preview = screen.getByTestId("nda-preview");
    expect(
      within(preview).getByRole("heading", {
        name: "Mutual Non-Disclosure Agreement",
        level: 2,
      }),
    ).toBeInTheDocument();
    expect(within(preview).getByText("Governing Law & Jurisdiction")).toBeInTheDocument();
    expect(within(preview).getByText("1. Introduction")).toBeInTheDocument();
    expect(within(preview).getByText("11. General")).toBeInTheDocument();
  });

  it("updates the live preview as the user types", async () => {
    const user = userEvent.setup();
    render(<NdaCreator />);

    await user.type(
      screen.getByLabelText("Finalidade (Purpose)"),
      "Evaluating a partnership",
    );

    const preview = screen.getByTestId("nda-preview");
    expect(
      within(preview).getAllByText(/Evaluating a partnership/).length,
    ).toBeGreaterThan(0);
  });

  it("shows validation errors and blocks PDF download when the form is invalid", async () => {
    const user = userEvent.setup();
    render(<NdaCreator />);

    await user.click(screen.getByRole("button", { name: "Baixar PDF" }));

    expect(
      await screen.findByText("Informe a finalidade (Purpose)."),
    ).toBeInTheDocument();
    expect(screen.getByText("Informe a lei aplicável (Governing Law).")).toBeInTheDocument();
    expect(screen.getByText("Informe a jurisdição.")).toBeInTheDocument();
    expect(screen.getByText("Informe a assinatura da Parte 1.")).toBeInTheDocument();
    expect(downloadNdaPdf).not.toHaveBeenCalled();
  });

  it("downloads the PDF once the form is complete", async () => {
    const user = userEvent.setup();
    render(<NdaCreator />);

    await fillRequiredFields(user);
    await user.click(screen.getByRole("button", { name: "Baixar PDF" }));

    await waitFor(() => expect(downloadNdaPdf).toHaveBeenCalledTimes(1));
    const model = downloadNdaPdf.mock.calls[0][0] as {
      purpose: string;
      governingLaw: string;
      jurisdiction: string;
      modifications: string;
      parties: Array<{ printName: string }>;
    };
    expect(model.purpose).toBe("Evaluating a business relationship");
    expect(model.governingLaw).toBe("Delaware");
    expect(model.jurisdiction).toBe("New Castle, DE");
    expect(model.modifications).toBe("None");
    expect(model.parties[0].printName).toBe("Alice Smith");
    expect(model.parties[1].printName).toBe("Bob Jones");
  });

  it("restores a saved draft from localStorage on mount", async () => {
    saveNdaDraft(completeForm());
    render(<NdaCreator />);

    await waitFor(() =>
      expect(screen.getByLabelText("Finalidade (Purpose)")).toHaveValue(
        "Evaluating a business relationship",
      ),
    );
    expect(screen.getByLabelText("Lei aplicável (Governing Law)")).toHaveValue(
      "Delaware",
    );
  });

  it("ignores corrupted localStorage data without crashing", async () => {
    localStorage.setItem("prelegal:mnda-draft", "{broken json");
    render(<NdaCreator />);

    expect(screen.getByLabelText("Finalidade (Purpose)")).toHaveValue("");
  });

  it("persists changes to localStorage", async () => {
    const user = userEvent.setup();
    render(<NdaCreator />);

    await user.type(screen.getByLabelText("Finalidade (Purpose)"), "Draft purpose");

    await waitFor(() => {
      const stored = localStorage.getItem("prelegal:mnda-draft");
      expect(stored).toContain("Draft purpose");
    });
  });

  it("renders HTML-like input as plain text in the preview", async () => {
    const user = userEvent.setup();
    render(<NdaCreator />);

    await user.type(
      screen.getByLabelText("Finalidade (Purpose)"),
      '<img src=x onerror="alert(1)">',
    );

    const preview = screen.getByTestId("nda-preview");
    expect(preview.querySelector("img")).toBeNull();
    expect(
      within(preview).getAllByText(/<img src=x onerror="alert\(1\)">/).length,
    ).toBeGreaterThan(0);
  });
});
