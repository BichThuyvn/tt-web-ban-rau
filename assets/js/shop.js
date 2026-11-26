(() => {
  const grid = document.getElementById("shop-grid");
  if (!grid) return;

  const MAX = 200000;
  const form = document.getElementById("shop-filter");
  const sortSel = document.getElementById("shop-sort");
  const emptyMsg = document.getElementById("shop-empty");
  const rangeBox = document.getElementById("range");
  const rMin = document.getElementById("range-min");
  const rMax = document.getElementById("range-max");
  const nMin = document.getElementById("price-min");
  const nMax = document.getElementById("price-max");
  const cards = [...grid.children];

  // --- MỚI THÊM: Lấy từ khóa ?q=... trên URL và chuẩn hóa tiếng Việt ---
  const normalizeText = (str) =>
    (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .trim();

  const urlParams = new URLSearchParams(window.location.search);
  let searchQuery = normalizeText(urlParams.get("q"));
  // Tự động tick checkbox danh mục nếu có ?cat=... trên URL ---
  const catParam = urlParams.get("cat");
  if (catParam) {
    const catCheckbox = form.querySelector(
      `input[name="category"][value="${catParam}"]`,
    );
    if (catCheckbox) catCheckbox.checked = true;
  }

  // Điền lại từ khóa vào ô tìm kiếm trên Header (nếu có)
  const headerSearchInput = document.querySelector(".search-box .search-input");
  if (headerSearchInput && urlParams.get("q")) {
    headerSearchInput.value = urlParams.get("q").trim();
  }
  // -------------------------------------------------------------------

  const values = (name) =>
    [...form.querySelectorAll(`input[name="${name}"]:checked`)].map(
      (i) => i.value,
    );

  const clearRadios = () =>
    form
      .querySelectorAll('input[name="price"]')
      .forEach((r) => (r.checked = false));

  // Đồng bộ thanh trượt và ô nhập giá
  function setPrice(min, max) {
    min = Math.min(Math.max(Number(min) || 0, 0), MAX);
    max = Math.min(Math.max(max === "" ? MAX : Number(max), 0), MAX);
    if (min > max) [min, max] = [max, min];

    rMin.value = nMin.value = min;
    rMax.value = nMax.value = max;
    rangeBox.style.setProperty("--from", (min / MAX) * 100 + "%");
    rangeBox.style.setProperty("--to", (max / MAX) * 100 + "%");
  }

  // Ẩn/hiện thẻ theo bộ lọc
  function apply() {
    const min = Number(nMin.value);
    const max = Number(nMax.value);
    const cats = values("category");
    const origins = values("origin");
    const statuses = values("status");
    let shown = 0;

    cards.forEach((card) => {
      const d = card.dataset;
      const price = Number(d.price);

      // Lấy tên sản phẩm từ data-name hoặc thẻ tiêu đề bên trong card
      const rawName =
        d.name ||
        card.querySelector("h2, h3, .product-title")?.textContent ||
        "";
      const matchName =
        !searchQuery || normalizeText(rawName).includes(searchQuery);

      const ok =
        matchName &&
        price >= min &&
        (max >= MAX || price <= max) &&
        (!cats.length || cats.includes(d.category)) &&
        (!origins.length || origins.includes(d.origin)) &&
        statuses.every((s) =>
          s === "outofstock" ? d.instock === "0" : d[s] === "1",
        );

      card.hidden = !ok;
      if (ok) shown++;
    });

    emptyMsg.hidden = shown > 0;
  }

  // Sắp xếp lại thứ tự thẻ trong DOM
  function sort() {
    const by = {
      "price-asc": (a, b) => a.dataset.price - b.dataset.price,
      "price-desc": (a, b) => b.dataset.price - a.dataset.price,
      rating: (a, b) => b.dataset.rating - a.dataset.rating,
    }[sortSel.value];

    cards.sort(by).forEach((card) => grid.appendChild(card));
  }

  // Sự kiện
  form.addEventListener("submit", (e) => e.preventDefault());

  form.addEventListener("change", (e) => {
    if (e.target.name === "price") {
      const [a, b] = e.target.value.split("-");
      setPrice(a, b);
    }
    apply();
  });

  rMin.addEventListener("input", () => {
    setPrice(Math.min(rMin.value, rMax.value), rMax.value);
    clearRadios();
    apply();
  });

  rMax.addEventListener("input", () => {
    setPrice(rMin.value, Math.max(rMax.value, rMin.value));
    clearRadios();
    apply();
  });

  [nMin, nMax].forEach((el) =>
    el.addEventListener("change", () => {
      setPrice(nMin.value, nMax.value);
      clearRadios();
      apply();
    }),
  );

  document.getElementById("price-apply").addEventListener("click", () => {
    setPrice(nMin.value, nMax.value);
    clearRadios();
    apply();
  });

  document.getElementById("filter-reset").addEventListener("click", () => {
    form.reset();
    // --- MỚI THÊM: Xóa luôn từ khóa tìm kiếm khi bấm Đặt lại bộ lọc ---
    searchQuery = "";
    if (headerSearchInput) headerSearchInput.value = "";
    if (window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
    // -----------------------------------------------------------------
    setPrice(0, MAX);
    apply();
  });

  sortSel.addEventListener("change", sort);

  // Nút mở/đóng bộ lọc trên mobile
  const toggle = document.getElementById("filter-toggle");
  const sidebar = document.getElementById("shop-sidebar");
  toggle.addEventListener("click", () => {
    const open = sidebar.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open);
  });

  // Khởi tạo
  setPrice(0, MAX);
  sort();
  apply();
})();
