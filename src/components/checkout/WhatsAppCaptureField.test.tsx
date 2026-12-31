import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import WhatsAppCaptureField, { initialWhatsAppValue } from "./WhatsAppCaptureField";

describe("WhatsApp order updates default", () => {
  it("starts checked and lets the customer uncheck it", () => {
    function Field() {
      const [value, setValue] = useState(() => initialWhatsAppValue(null));
      return <WhatsAppCaptureField value={value} onChange={setValue} />;
    }
    render(<Field />);
    const checkbox = screen.getByRole("checkbox", { name: "Send me order updates on WhatsApp from Bazuki." });
    expect(checkbox).toBeChecked();
    fireEvent.click(checkbox);
    expect(checkbox).not.toBeChecked();
  });

  it("respects a previously unchecked choice", () => {
    expect(initialWhatsAppValue(JSON.stringify({ phone: "9876543210", consent: false })))
      .toEqual({ phone: "9876543210", consent: false });
  });
});