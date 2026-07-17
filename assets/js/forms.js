/**
 * AURORA THEME — forms.js
 * Generic client-side validation helpers. Real forms (contact, newsletter,
 * login, quote request, etc.) are built in later iterations and simply
 * call AuroraForms.validate(formEl) — this file only defines the reusable
 * validation engine and error-display convention, so every form behaves
 * consistently without duplicating logic per page.
 */

const AuroraForms = (() => {
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PHONE_PATTERN = /^[+]?[\d\s()-]{7,20}$/;

  const VALIDATORS = {
    required: (value) => value.trim().length > 0,
    email: (value) => EMAIL_PATTERN.test(value.trim()),
    phone: (value) => PHONE_PATTERN.test(value.trim()),
    minlength: (value, param) => value.trim().length >= parseInt(param, 10),
    maxlength: (value, param) => value.trim().length <= parseInt(param, 10),
    match: (value, param, form) => value === (form.querySelector(`[name="${param}"]`)?.value ?? ""),
  };

  const DEFAULT_MESSAGES = {
    required: "This field is required.",
    email: "Enter a valid email address.",
    phone: "Enter a valid phone number.",
    minlength: "This field is too short.",
    maxlength: "This field is too long.",
    match: "Fields do not match.",
  };

  /** Show an inline error under a field, creating the element if needed. */
  function showFieldError(field, message) {
    field.classList.add("is-invalid");
    field.setAttribute("aria-invalid", "true");

    let errorEl = field.parentElement.querySelector(".field-error");
    if (!errorEl) {
      errorEl = document.createElement("div");
      errorEl.className = "field-error text-small";
      errorEl.setAttribute("role", "alert");
      field.insertAdjacentElement("afterend", errorEl);
    }
    const errorId = field.id ? `${field.id}-error` : AuroraUtils.uid("field-error");
    errorEl.id = errorId;
    errorEl.textContent = message;
    field.setAttribute("aria-describedby", errorId);
  }

  /** Clear a field's error state. */
  function clearFieldError(field) {
    field.classList.remove("is-invalid");
    field.removeAttribute("aria-invalid");
    const errorEl = field.parentElement.querySelector(".field-error");
    if (errorEl) errorEl.remove();
  }

  /** Validate a single field against its data-rules attribute.
   *  Example: <input data-rules="required|email"> */
  function validateField(field, form) {
    const rules = (field.getAttribute("data-rules") || "").split("|").filter(Boolean);
    clearFieldError(field);

    for (const rule of rules) {
      const [ruleName, param] = rule.split(":");
      const validatorFn = VALIDATORS[ruleName];
      if (!validatorFn) continue;

      const isValid = validatorFn(field.value, param, form);
      if (!isValid) {
        const customMessage = field.getAttribute(`data-message-${ruleName}`);
        showFieldError(field, customMessage || DEFAULT_MESSAGES[ruleName]);
        return false;
      }
    }
    return true;
  }

  /** Validate every rule-bearing field in a form. Returns true if all pass. */
  function validate(form) {
    const fields = form.querySelectorAll("[data-rules]");
    let allValid = true;
    fields.forEach((field) => {
      if (!validateField(field, form)) allValid = false;
    });
    return allValid;
  }

  /** Wire live (on-blur + on-input-after-error) validation for a form. */
  function bindLiveValidation(form) {
    form.querySelectorAll("[data-rules]").forEach((field) => {
      field.addEventListener("blur", () => validateField(field, form));
      field.addEventListener("input", () => {
        if (field.classList.contains("is-invalid")) validateField(field, form);
      });
    });
  }

  /** Auto-bind every <form data-validate> found on the page. Submission
   *  itself (fetch/XHR to a backend) is wired per-form in later iterations;
   *  this only guarantees consistent client-side validation runs first. */
  function init() {
    document.querySelectorAll("form[data-validate]").forEach((form) => {
      bindLiveValidation(form);
      form.addEventListener("submit", (event) => {
        if (!validate(form)) {
          event.preventDefault();
          const firstInvalid = form.querySelector(".is-invalid");
          if (firstInvalid) firstInvalid.focus();
        }
      });
    });
  }

  return { init, validate, validateField, showFieldError, clearFieldError };
})();
