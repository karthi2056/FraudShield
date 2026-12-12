
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "../App";

describe("FraudShield App", () => {
  it("renders without crashing", () => {
    render(<App />);

    expect(document.body).toBeTruthy();
  });
});
