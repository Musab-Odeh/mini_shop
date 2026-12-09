import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../components/ui/Button";

describe("Button", () => {
  it("renders children and triggers onClick", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<Button onClick={handleClick}>Add to cart</Button>);

    const button = screen.getByRole("button", { name: "Add to cart" });
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute("type", "button");

    await user.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("does not call onClick when disabled", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <Button onClick={handleClick} disabled>
        Disabled action
      </Button>
    );

    const button = screen.getByRole("button", { name: "Disabled action" });
    expect(button).toBeDisabled();

    await user.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("forwards aria attributes like aria-pressed", () => {
    render(
      <Button aria-pressed={true} aria-label="Beauty category">
        Beauty
      </Button>
    );

    const button = screen.getByRole("button", { name: "Beauty category" });
    expect(button).toHaveAttribute("aria-pressed", "true");
  });
});