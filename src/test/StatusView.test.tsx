import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { StatusView } from "../components/StatusView";

describe("StatusView", () => {
  it("renders loading status with accessible role", () => {
    render(<StatusView status="loading" />);

    const status = screen.getByRole("status");
    expect(status).toBeInTheDocument();
    expect(screen.getByText("Loading products...")).toBeInTheDocument();
  });

  it("renders error alert and calls onRetry when Try again is clicked", async () => {
    const user = userEvent.setup();
    const handleRetry = vi.fn();

    render(<StatusView status="error" onRetry={handleRetry} />);

    const alert = screen.getByRole("alert");
    expect(alert).toBeInTheDocument();
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();

    const retryBtn = screen.getByRole("button", { name: "Try again" });
    await user.click(retryBtn);
    expect(handleRetry).toHaveBeenCalledTimes(1);
  });

  it("renders empty state message for combined search and category filters", () => {
    render(
      <StatusView
        status="empty"
        searchQuery="  phone  "
        selectedCategory="smartphones"
      />
    );

    expect(screen.getByText("No products found")).toBeInTheDocument();
    expect(
      screen.getByText('Nothing matches "phone" in smartphones')
    ).toBeInTheDocument();
  });

  it("renders empty state message for search query alone", () => {
    render(<StatusView status="empty" searchQuery="blender" />);

    expect(screen.getByText('Nothing matches "blender"')).toBeInTheDocument();
  });

  it("renders empty state message for category filter alone", () => {
    render(<StatusView status="empty" selectedCategory="groceries" />);

    expect(
      screen.getByText("No products found in groceries")
    ).toBeInTheDocument();
  });
});