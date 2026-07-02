(() => {
  const DEFAULT_CFG = {
    apiUrl: "/api/chat",
    notifyEmail: "arwinli@163.com",
  };

  function cfg() {
    return { ...DEFAULT_CFG, ...(window.QS_LEAD_CFG || {}) };
  }

  function pageLang() {
    return document.documentElement.lang || document.body.dataset.lang || "en";
  }

  function payloadFromForm(form) {
    const data = new FormData(form);
    const get = (name) => String(data.get(name) || "").trim();
    const message = get("contents") || get("message") || get("inquiry_message");
    const productInput = form.querySelector('[name="product"]');
    return {
      name: get("customer_name") || get("inquiry_name") || get("name"),
      email: get("email") || get("inquiry_email"),
      phone: get("mobile") || get("inquiry_phone") || get("phone"),
      country: get("country") || get("inquiry_country"),
      product: productInput ? productInput.value.trim() : "",
      message,
      page: location.href,
      lang: pageLang(),
      source: form.id === "skInquiry" || form.querySelector('[name="product_id"]')
        ? "product-inquiry"
        : "inquiry-form",
    };
  }

  function validatePayload(payload) {
    if (!payload.name) return false;
    if (!payload.email) return false;
    if (!payload.message || payload.message.length < 2) return false;
    return true;
  }

  function ensureStatus(form) {
    let el = form.querySelector(".contact-form-success, .inquiry-form__status");
    if (el) return el;
    el = document.createElement("p");
    el.className = "inquiry-form__status contact-form-success";
    el.hidden = true;
    form.appendChild(el);
    return el;
  }

  function setSubmitting(form, submitting) {
    const btn = form.querySelector('[type="submit"], .sk-content-message-form-button, .btn-primary[type="submit"]');
    if (!btn) return;
    if (submitting) {
      btn.disabled = true;
      if (!btn.dataset.prevText) btn.dataset.prevText = btn.textContent || btn.value || "";
      if ("value" in btn) btn.value = "Sending…";
      else btn.textContent = "Sending…";
    } else {
      btn.disabled = false;
      const prev = btn.dataset.prevText || "Submit";
      if ("value" in btn) btn.value = prev;
      else btn.textContent = prev;
    }
  }

  function showSuccess(form, text) {
    const el = ensureStatus(form);
    el.hidden = false;
    el.textContent = text;
    el.style.color = "#065f46";
  }

  function showError(form, text) {
    const el = ensureStatus(form);
    el.hidden = false;
    el.textContent = text;
    el.style.color = "#b45309";
  }

  async function submitInquiry(form) {
    form.classList.add("is-invalid");
    if (typeof form.reportValidity === "function" && !form.reportValidity()) {
      return false;
    }

    const payload = payloadFromForm(form);
    if (!validatePayload(payload)) {
      if (typeof form.reportValidity === "function") form.reportValidity();
      return false;
    }

    setSubmitting(form, true);
    showError(form, "Sending…");

    try {
      const res = await fetch(cfg().apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "send failed");

      showSuccess(
        form,
        form.dataset.successMessage ||
          "Thank you! Your message has been sent. We will reply shortly."
      );
      form.reset();
      return true;
    } catch (err) {
      console.error(err);
      showError(
        form,
        "Unable to send right now. Please email us at " + cfg().notifyEmail + "."
      );
      return false;
    } finally {
      setSubmitting(form, false);
    }
  }

  function bindContactForm(form) {
    if (!form || form.dataset.inquiryBound === "1") return;
    form.dataset.inquiryBound = "1";
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submitInquiry(form);
    });
  }

  document.querySelectorAll(".contact-form").forEach(bindContactForm);

  document.querySelectorAll("#skInquiry").forEach((form) => {
    bindContactForm(form);
  });

  window.inquirySubmitForm = function inquirySubmitForm(selector) {
    const form = typeof selector === "string" ? document.querySelector(selector) : selector;
    if (form) submitInquiry(form);
    return false;
  };
})();
