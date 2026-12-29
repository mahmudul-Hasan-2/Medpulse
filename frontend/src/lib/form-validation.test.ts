import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validateLoginForm, validateRegisterForm } from "./form-validation";

describe("Frontend Form Validators", () => {
  it("flags invalid email and missing password on login", () => {
    const errs = validateLoginForm("not-an-email", "");
    assert.ok(errs.email);
    assert.ok(errs.password);
  });

  it("validates patient registration fields cleanly", () => {
    const validErrs = validateRegisterForm({
      fullName: "Jordan Taylor",
      email: "jordan@example.com",
      password: "Password@123",
      phone: "+1-312-555-0199",
    });
    assert.deepEqual(validErrs, {});
  });
});
