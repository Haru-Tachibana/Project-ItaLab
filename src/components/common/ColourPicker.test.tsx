import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ColourPicker } from "./ColourPicker";

describe("ColourPicker", () => {
  it("applies a typed colour on Enter and normalises it", async () => {
    const onChange = vi.fn();
    render(<ColourPicker label="包身" value="#FFFFFF" onChange={onChange} />);
    const input = screen.getByLabelText("色值");
    await userEvent.clear(input);
    await userEvent.type(input, "a34f63{Enter}");
    expect(onChange).toHaveBeenCalledWith("#A34F63");
  });

  it("explains invalid input and does not apply it", async () => {
    const onChange = vi.fn();
    render(<ColourPicker label="包身" value="#FFFFFF" onChange={onChange} />);
    const input = screen.getByLabelText("色值");
    await userEvent.clear(input);
    await userEvent.type(input, "pink");
    await userEvent.tab();
    expect(screen.getByRole("alert")).toHaveTextContent("请输入 6 位色值");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("marks the selected swatch", async () => {
    const onChange = vi.fn();
    render(<ColourPicker label="包身" value="#FFFFFF" onChange={onChange} />);
    expect(screen.getByRole("button", { name: "#FFFFFF" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: "#7A2438" }));
    expect(onChange).toHaveBeenCalledWith("#7A2438");
  });
});
