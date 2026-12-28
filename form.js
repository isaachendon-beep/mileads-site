(function () {
  const forms = document.querySelectorAll("[data-preview-form]");
  const menuBtn = document.querySelector("[data-menu-btn]");
  const mobileNav = document.querySelector("[data-mobile-nav]");

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () {
      const open = mobileNav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mobileNav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  function value(form, name) {
    const field = form.elements.namedItem(name);
    return field ? String(field.value || "").trim() : "";
  }

  function setError(form, name, message) {
    const input = form.elements.namedItem(name);
    const error = form.querySelector('[data-error-for="' + name + '"]');
    if (input) input.setAttribute("aria-invalid", message ? "true" : "false");
    if (error) error.textContent = message || "";
  }

  function looksLikeEmail(text) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
  }

  function looksLikePhone(text) {
    const digits = text.replace(/[^\d+]/g, "");
    return /^(?:\+44|0)\d{9,10}$/.test(digits) || /^\+?\d{10,15}$/.test(digits);
  }

  function looksLikeUrl(text) {
    if (!text) return true;
    const candidate = /^https?:\/\//i.test(text) ? text : "https://" + text;
    try {
      const url = new URL(candidate);
      return Boolean(url.hostname && url.hostname.includes("."));
    } catch (err) {
      return false;
    }
  }

  function validate(form) {
    let ok = true;
    const name = value(form, "name");
    const business = value(form, "business");
    const area = value(form, "area");
    const website = value(form, "website");
    const contact = value(form, "contact");

    setError(form, "name", name ? "" : "Enter your name.");
    setError(form, "business", business ? "" : "Enter your business name.");
    setError(form, "area", area ? "" : "Enter the town or area you cover.");
    setError(
      form,
      "website",
      looksLikeUrl(website) ? "" : "Enter a website address, or leave this blank."
    );

    let contactError = "";
    if (!contact) contactError = "Enter a phone number or email address.";
    else if (!looksLikeEmail(contact) && !looksLikePhone(contact)) {
      contactError = "Enter a valid UK phone number or email address.";
    }
    setError(form, "contact", contactError);

    if (!name || !business || !area || !looksLikeUrl(website) || contactError) ok = false;
    return ok;
  }

  function buildMailto(form) {
    const lines = [
      "Free homepage preview request",
      "",
      "Name: " + value(form, "name"),
      "Business: " + value(form, "business"),
      "Town/Area: " + value(form, "area"),
      "Website: " + (value(form, "website") || "None given"),
      "Phone or email: " + value(form, "contact"),
    ];
    const subject = encodeURIComponent("Free website preview — " + value(form, "business"));
    const body = encodeURIComponent(lines.join("\n"));
    return "mailto:isaachendon@mileads.co.uk?subject=" + subject + "&body=" + body;
  }

  forms.forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!validate(form)) {
        const firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const mailto = buildMailto(form);
      const status = form.querySelector("[data-form-status]");
      const mailLink = form.querySelector("[data-mailto-link]");
      form.classList.add("is-sent");
      if (status) {
        status.classList.add("show");
        status.focus();
        status.scrollIntoView({ block: "center", behavior: "smooth" });
      }
      if (mailLink) mailLink.setAttribute("href", mailto);
      window.location.href = mailto;
    });

    form.querySelectorAll("input").forEach(function (input) {
      input.addEventListener("input", function () {
        if (input.getAttribute("aria-invalid") === "true") validate(form);
      });
    });
  });
})();
