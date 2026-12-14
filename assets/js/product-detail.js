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

  // Đổi ảnh chính khi bấm ảnh nhỏ
  thumbs.forEach((btn) =>
    btn.addEventListener("click", () => {
      // mainImg.src = btn.dataset.src;
      mainImg.src = withBase(btn.dataset.src);
      thumbs.forEach((t) => t.classList.toggle("is-active", t === btn));
    }),
  );

  // Xem ảnh phóng to
  const box = root.querySelector("#pd-lightbox");
  const boxImg = box.querySelector("img");
  root.querySelector("#pd-zoom-open").addEventListener("click", () => {
    boxImg.src = mainImg.src;
    box.showModal();
  });
  box.addEventListener("click", (e) => {
    if (e.target === box || e.target.closest(".pd-lightbox-close")) box.close();
  });

  // Số lượng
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

  // Thêm vào giỏ: phát sự kiện để phần giỏ hàng của bạn lắng nghe
  // root.querySelector("#pd-add").addEventListener("click", () => {
  //   const weight = root.querySelector('input[name="weight"]:checked')?.value;
  //   document.dispatchEvent(
  //     new CustomEvent("cart:add", {
  //       detail: {
  //         name: root.dataset.name,
  //         price: Number(root.dataset.price),
  //         weight,
  //         quantity: Number(qty.value),
  //       },
  //     }),
  //   );
  // });

  // Thêm vào giỏ / Mua ngay
  const addToCart = () => {
    const weight = root.querySelector('input[name="weight"]:checked')?.value;
    document.dispatchEvent(
      new CustomEvent("cart:add", {
        detail: {
          name: root.dataset.name,
          sku: root.dataset.sku,
          // image: root.dataset.image,
          image: withBase(root.dataset.image),
          price: Number(root.dataset.price),
          weight,
          quantity: Number(qty.value),
        },
      }),
    );
  };
  root.querySelector("#pd-add").addEventListener("click", addToCart);
  root.querySelector(".pd-btn--outline").addEventListener("click", addToCart);

  // trang chi tiet san pham
  // Lấy danh sách các nút tab và các khung nội dung tương ứng
  const tabs = root.querySelectorAll('.pd-tablist [role="tab"]');
  const panels = root.querySelectorAll('[role="tabpanel"]');

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      // 1. Tắt trạng thái active của tất cả nút tab và ẩn hết nội dung
      tabs.forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      panels.forEach((panel) => {
        panel.hidden = true;
      });

      // 2. Bật active cho tab vừa bấm và hiện khung nội dung của nó
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      panels[index].hidden = false;
    });
  });
})();
