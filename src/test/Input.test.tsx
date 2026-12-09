import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Input } from "../components/ui/Input";

describe("Input", () => {
  it("renders with aria-label and calls onChange when typing", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <Input
        aria-label="Search products"
        placeholder="Search products..."
        value=""
        onChange={handleChange}
      />
    );

    const input = screen.getByLabelText("Search products");
    expect(input).toBeInTheDocument();

    await user.type(input, "phone");
    expect(handleChange).toHaveBeenCalled();
  });

  it("calls onClear when the clear button is clicked", async () => {
    const user = userEvent.setup();
    const handleClear = vi.fn();

    render(
      <Input
        aria-label="Search products"
        value="laptop"
        onChange={() => {}}
        onClear={handleClear}
        clearLabel="Clear search"
      />
    );

    const clearBtn = screen.getByRole("button", { name: "Clear search" });
    await user.click(clearBtn);
    expect(handleClear).toHaveBeenCalledTimes(1);
  });

  it("respects the disabled attribute", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <Input
        aria-label="Search products"
        value=""
        onChange={handleChange}
        disabled
      />
    );

    const input = screen.getByLabelText("Search products");
    expect(input).toBeDisabled();

    await user.type(input, "abc");
    expect(handleChange).not.toHaveBeenCalled();
  });
});