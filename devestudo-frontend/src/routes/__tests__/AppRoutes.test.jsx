import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import AppRoutes from "../AppRoutes";

describe("AppRoutes", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/");
  });

  it("shows a not-found page for unknown paths", () => {
    window.history.replaceState({}, "", "/rota-inexistente");

    render(<AppRoutes />);

    expect(screen.getByRole("heading", { name: "404 — Página não encontrada" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voltar ao início" })).toHaveAttribute("href", "/");
  });
});
