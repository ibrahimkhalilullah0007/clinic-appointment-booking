import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("customer journey section", () => {
  it("renders How it works with who it is for and every journey step", () => {
    const html = renderToString(<App />);
    expect(html).toContain("How it works");
    expect(html).toContain(
      "For patients and families booking a chamber visit on a phone, with sample doctors and sample fees throughout.",
    );
    for (const title of [
      "Choose your sample doctor",
      "Pick a date and time",
      "Add patient details",
      "Review and confirm",
      "Manage your booking",
    ]) {
      expect(html).toContain(title);
    }
  });
});
