(() => {
  const BASE = window.location.pathname.startsWith("/tt-web-ban-rau")
    ? "/tt-web-ban-rau"
    : "";
  const withBase = (path) => {
    if (!path || /^(https?:|data:|blob:)/.test(path)) return path;
    const clean = path.startsWith("/") ? path : `/${path}`;
    return BASE && !clean.startsWith(BASE) ? `${BASE}${clean}` : clean;
  };

  const root = document.querySelector(".pd");
  if (!root) return;

  const mainImg = root.querySelector("#pd-main-img");
  const thumbs = [...root.querySelectorAll(".pd-thumb")];
  const qty = root.querySelector("#pd-qty");

  thumbs.forEach((btn) =>
    btn.addEventListener("click", () => {
      mainImg.src = withBase(btn.dataset.src);
      thumbs.forEach((t) => t.classList.toggle("is-active", t === btn));
    }),
  );

  const box = root.querySelector("#pd-lightbox");
  const boxImg = box.querySelector("img");
  root.querySelector("#pd-zoom-open").addEventListener("click", () => {
    boxImg.src = mainImg.src;
    box.showModal();
  });
  box.addEventListener("click", (e) => {
    if (e.target === box || e.target.closest(".pd-lightbox-close")) box.close();
  });

  const clamp = (v) => Math.min(99, Math.max(1, Math.floor(Number(v)) || 1));
  root.querySelector("#qty-minus").addEventListener("click", () => {
    qty.value = clamp(qty.value - 1);
  });
  root.querySelector("#qty-plus").addEventListener("click", () => {
    qty.value = clamp(Number(qty.value) + 1);
  });
  qty.addEventListener("change", () => {
    qty.value = clamp(qty.value);
  });

  const addToCart = () => {
    const weight =
      root.querySelector('input[name="weight"]:checked')?.value ||
      (root.dataset.unit === "combo" ? "1 combo" : "1kg");

    document.dispatchEvent(
      new CustomEvent("cart:add", {
        detail: {
          name: root.dataset.name,
          sku: root.dataset.sku || "",
          image: withBase(root.dataset.image),
          price: Number(root.dataset.price) || 0,
          unit: root.dataset.unit === "combo" ? "combo" : "kg",
          weight,
          quantity: clamp(qty.value),
        },
      }),
    );
  };

  root.querySelector("#pd-add")?.addEventListener("click", addToCart);

  const buyNow = root.querySelector(".pd-btn--outline");
  buyNow?.addEventListener("click", (e) => {
    if (buyNow.getAttribute("aria-disabled") === "true") {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    addToCart();
    window.location.href = withBase("/gio-hang/");
  });

  const tabs = root.querySelectorAll('.pd-tablist [role="tab"]');
  const panels = root.querySelectorAll('[role="tabpanel"]');

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      panels.forEach((panel) => {
        panel.hidden = true;
      });

      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      panels[index].hidden = false;
    });
  });
})();
