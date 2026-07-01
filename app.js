(() => {
  const pathname = location.pathname.replace(/\\/g, "/");
  const pathParts = pathname.split("/").filter(Boolean);
  const path = pathParts[pathParts.length - 1] || "index.html";
  const categories = new Set(
    (document.body.dataset.productCategories ||
      "Cleaning-machine,Vegetable-slicer,Meat-cutter,Dryer,Stir-fry-machine,Slaughtering-equipment,Chicken-Slaughtering-Equipment,Small-Capacity-Standalone-Equipment,Live-Poultry-Conveying-Equipment,Scalding---Plucking-Equipment,Chicken-Feet-By-product-Processing-Equipment,Cleaning---Pre-cooling-Equipment,-Cutting--Weighing---Packaging-Equipment,Spare-Parts---Supporting-Equipment,Internal-Organs---By-product-Treatment-Equipment"
    ).split(",").filter(Boolean)
  );
  const isCategoryPage = pathParts.some((part) => categories.has(part));
  const section =
    pathname.includes("/products/") ? "products.html" :
    isCategoryPage ? "products.html" :
    pathname.includes("/articles/") ? "news.html" :
    path;

  document.querySelectorAll(".nav > a, .nav-dropdown > a").forEach((a) => {
    const href = a.getAttribute("href");
    if (href && (href.endsWith(section) || (section === "index.html" && href.endsWith("/index.html")))) {
      a.classList.add("active");
    }
  });

  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", (e) => {
      if (!nav.contains(e.target) && !toggle.contains(e.target)) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        nav.querySelectorAll(".nav-dropdown.is-open, .nav-dropdown-group.is-open").forEach((el) => {
          el.classList.remove("is-open");
        });
        nav.querySelectorAll(".nav-submenu-toggle[aria-expanded='true']").forEach((btn) => {
          btn.setAttribute("aria-expanded", "false");
        });
      }
    });
  }

  document.querySelectorAll(".nav-dropdown").forEach((dropdown) => {
    const trigger = dropdown.querySelector(":scope > a");
    trigger?.addEventListener("click", (e) => {
      if (!window.matchMedia("(max-width: 1024px)").matches) return;
      e.preventDefault();
      const open = dropdown.classList.toggle("is-open");
      dropdown.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  document.querySelectorAll(".nav-submenu-toggle").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const group = btn.closest(".nav-dropdown-group");
      if (!group) return;
      const open = group.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  const langSwitch = document.querySelector(".lang-switch");
  const langToggle = document.querySelector(".lang-switch-toggle");
  if (langSwitch && langToggle) {
    langToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = langSwitch.classList.toggle("is-open");
      langToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", () => {
      langSwitch.classList.remove("is-open");
      langToggle.setAttribute("aria-expanded", "false");
    });
  }

  const floatContact = document.querySelector(".float-contact");
  const floatToggle = document.querySelector(".float-contact-toggle");
  if (floatContact && floatToggle) {
    floatToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = floatContact.classList.toggle("is-open");
      floatToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", () => {
      floatContact.classList.remove("is-open");
      floatToggle.setAttribute("aria-expanded", "false");
    });
  }

  const slider = document.querySelector("[data-slider]");
  if (slider) {
    const slides = [...slider.querySelectorAll(".hero-slide")];
    const dots = [...slider.querySelectorAll(".hero-dot")];
    let index = 0;
    let timer;

    const show = (i) => {
      index = (i + slides.length) % slides.length;
      slides.forEach((s, n) => s.classList.toggle("is-active", n === index));
      dots.forEach((d, n) => d.classList.toggle("is-active", n === index));
    };

    const restart = () => {
      clearInterval(timer);
      timer = setInterval(() => show(index + 1), 6000);
    };

    slider.querySelector(".hero-prev")?.addEventListener("click", () => {
      show(index - 1);
      restart();
    });
    slider.querySelector(".hero-next")?.addEventListener("click", () => {
      show(index + 1);
      restart();
    });
    dots.forEach((dot, i) => dot.addEventListener("click", () => {
      show(i);
      restart();
    }));

    slider.addEventListener("mouseenter", () => clearInterval(timer));
    slider.addEventListener("mouseleave", restart);
    restart();
  }

  document.querySelectorAll(".product-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const id = tab.dataset.tab;
      document.querySelectorAll(".product-tab").forEach((t) => {
        t.classList.toggle("is-active", t === tab);
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      document.querySelectorAll(".product-panel").forEach((p) => {
        p.classList.toggle("is-active", p.dataset.panel === id);
      });
    });
  });

  document.querySelectorAll(".contact-form").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      form.classList.add("is-invalid");
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const data = new FormData(form);
      const subject = encodeURIComponent("Website inquiry from " + (data.get("customer_name") || "visitor"));
      const body = encodeURIComponent(
        [
          "Name: " + (data.get("customer_name") || ""),
          "Email: " + (data.get("email") || ""),
          "Phone: " + (data.get("mobile") || ""),
          "Country: " + (data.get("country") || ""),
          "",
          "Message:",
          data.get("contents") || ""
        ].join("\n")
      );

      const success = form.querySelector(".contact-form-success");
      if (success) {
        success.hidden = false;
      }

      window.location.href = "mailto:evans@qsfoodmach.com?subject=" + subject + "&body=" + body;
    });
  });
})();
