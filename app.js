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

  function loadScript(src) {
    return new Promise((resolve) => {
      if (document.querySelector('script[src="' + src + '"]')) {
        resolve();
        return;
      }
      const el = document.createElement("script");
      el.src = src;
      el.onload = resolve;
      el.onerror = resolve;
      document.body.appendChild(el);
    });
  }

  if (!document.querySelector('script[src="/inquiry-form.js"]')) {
    loadScript("/assets/lead-config.js").then(() => loadScript("/inquiry-form.js"));
  }

  if (!document.querySelector('script[src="/float-contact.js"]')) {
    const script = document.createElement("script");
    script.src = "/float-contact.js";
    document.body.appendChild(script);
  }

  const followLinks = document.querySelector(".follow-links");
  if (followLinks && !document.querySelector(".follow-qr-grid")) {
    const grid = document.createElement("div");
    grid.className = "follow-qr-grid";
    grid.innerHTML =
      '<figure class="follow-qr-item"><img src="/assets/float/whatsapp-qr.png" width="88" height="88" alt="WhatsApp" loading="lazy" decoding="async" /><figcaption>WhatsApp</figcaption></figure>' +
      '<figure class="follow-qr-item"><img src="/assets/float/zalo-qr.png" width="88" height="88" alt="Zalo" loading="lazy" decoding="async" /><figcaption>Zalo</figcaption></figure>' +
      '<figure class="follow-qr-item"><img src="/assets/float/wechat-qr.png" width="88" height="88" alt="WeChat" loading="lazy" decoding="async" /><figcaption>WeChat</figcaption></figure>';
    followLinks.replaceWith(grid);
  }
})();
