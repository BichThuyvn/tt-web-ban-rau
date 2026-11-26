(() => {
  const KEY = "cart";
  const DEFAULT_WEIGHT = "1kg";

  const nf = new Intl.NumberFormat("vi-VN");
  const vnd = (n) => nf.format(Math.round(n)) + "đ";
  const $ = (sel) => document.querySelector(sel);
  const clampQty = (v) => Math.min(99, Math.max(1, Math.floor(Number(v)) || 1));
  const keyOf = (i) => `${i.sku || i.name}|${i.weight}`;

  // Quy đổi khối lượng ("500g" -> 0.5, "1kg" -> 1, "2kg" -> 2) đồng bộ với checkout-page.js
  const weightKg = (w) => {
    const m = String(w || "")
      .trim()
      .toLowerCase()
      .match(/^([\d.,]+)\s*(kg|g)$/);
    if (!m) return 1;
    const n = parseFloat(m[1].replace(",", "."));
    return (m[2] === "g" ? n / 1000 : n) || 1;
  };
  const kgOf = (i) => weightKg(i.weight) * i.quantity;

  const load = () => {
    try {
      const data = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  };

  let items = load();

  function commit() {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {}
    render();
    updateBadges();
  }

  // Thông báo nhỏ khi thêm vào giỏ
  function toast(name) {
    let el = document.getElementById("cart-toast");

    if (!el) {
      el = document.createElement("div");
      el.id = "cart-toast";
      el.setAttribute("role", "status");
      el.innerHTML = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="currentColor"/>
          <path d="m8 12 3 3 5-6" fill="none" stroke="#0d5c2a" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span class="toast-text"></span>`;
      document.body.appendChild(el);
    }

    el.querySelector(".toast-text").textContent =
      `Đã thêm "${name}" vào giỏ hàng`;
    el.classList.add("is-show");

    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.remove("is-show"), 2500);
  }

  // Thêm sản phẩm: trùng (cùng mã + khối lượng) thì cộng dồn số lượng và tự tick chọn mua
  function add(raw) {
    const item = {
      name: raw.name,
      sku: raw.sku || "",
      image: raw.image || "",
      price: Number(raw.price) || 0,
      weight: raw.weight || DEFAULT_WEIGHT,
      quantity: clampQty(raw.quantity),
      checked: true,
    };
    const found = items.find((i) => keyOf(i) === keyOf(item));
    if (found) {
      found.quantity = clampQty(found.quantity + item.quantity);
      found.checked = true;
    } else {
      items.push(item);
    }
    commit();
    toast(item.name);
  }

  // Số lượng hiển thị trên icon giỏ hàng ở header
  function updateBadges() {
    const total = items.reduce((s, i) => s + i.quantity, 0);
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.textContent = total;
      el.hidden = total === 0;
    });
  }

  // Trang giỏ hàng
  const list = $("#cart-list");
  const selectAllEl = $("#cart-select-all");
  const checkoutBtn = $("#btn-checkout");

  function render() {
    if (!list) return;

    const page = $(".cart");
    const freeFrom = Number(page.dataset.freeFrom) || 0;
    const fee = Number(page.dataset.fee) || 0;
    const tpl = $("#cart-item-tpl");

    list.replaceChildren(
      ...items.map((item, index) => {
        const li = tpl.content.firstElementChild.cloneNode(true);
        li.dataset.index = index;

        const isChecked = item.checked !== false;
        const cb = li.querySelector(".cart-select");
        if (cb) cb.checked = isChecked;
        li.classList.toggle("is-unchecked", !isChecked);

        const img = li.querySelector("img");
        img.src = item.image;
        img.alt = item.name;

        li.querySelector(".cart-item-name").textContent = item.name;

        const sku = li.querySelector(".cart-item-sku");
        if (item.sku) sku.querySelector("span").textContent = item.sku;
        else sku.remove();

        li.querySelector(".cart-item-weight").textContent = item.weight;
        li.querySelector(".cart-item-price").textContent =
          `${vnd(item.price)}/kg`;
        li.querySelector(".cart-qty-input").value = item.quantity;
        li.querySelector(".cart-item-total").textContent = vnd(
          item.price * kgOf(item),
        );
        return li;
      }),
    );

    // Lọc các sản phẩm được tick chọn để tính tiền theo đúng số kg
    const selectedItems = items.filter((i) => i.checked !== false);
    const subtotal = selectedItems.reduce((s, i) => s + i.price * kgOf(i), 0);
    const shipping =
      selectedItems.length === 0 || subtotal >= freeFrom ? 0 : fee;

    if (selectAllEl) {
      selectAllEl.checked =
        items.length > 0 && selectedItems.length === items.length;
      selectAllEl.indeterminate =
        selectedItems.length > 0 && selectedItems.length < items.length;
    }

    if (checkoutBtn) {
      const disabled = selectedItems.length === 0;
      checkoutBtn.setAttribute("aria-disabled", disabled ? "true" : "false");
    }

    $("#cart-count").textContent = items.length;
    $("#sum-count").textContent = selectedItems.length;
    $("#sum-subtotal").textContent = vnd(subtotal);
    $("#sum-shipping").textContent = shipping ? vnd(shipping) : "Miễn phí";
    $("#sum-total").textContent = vnd(subtotal + shipping);

    $("#cart-content").hidden = items.length === 0;
    $("#cart-empty").hidden = items.length > 0;
  }

  // Sự kiện
  document.addEventListener("cart:add", (e) => add(e.detail));

  // Nút "Thêm vào giỏ" trên thẻ sản phẩm
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".product-card .product-btn");
    if (!btn || btn.disabled) return;
    const card = btn.closest(".product-card");
    if (card.dataset.instock === "0") return;

    add({
      name: card.querySelector(".product-name").textContent.trim(),
      sku: card.dataset.sku,
      image: card.querySelector(".product-thumb img")?.getAttribute("src"),
      price: card.dataset.price,
      quantity: 1,
    });
  });

  if (list) {
    list.addEventListener("click", (e) => {
      const li = e.target.closest(".cart-item");
      if (!li) return;
      const index = Number(li.dataset.index);

      if (e.target.closest(".cart-minus")) {
        items[index].quantity = clampQty(items[index].quantity - 1);
      } else if (e.target.closest(".cart-plus")) {
        items[index].quantity = clampQty(items[index].quantity + 1);
      } else if (e.target.closest(".cart-item-remove")) {
        items.splice(index, 1);
      } else {
        return;
      }
      commit();
    });

    list.addEventListener("change", (e) => {
      const li = e.target.closest(".cart-item");
      if (!li) return;
      const index = Number(li.dataset.index);

      if (e.target.matches(".cart-select")) {
        items[index].checked = e.target.checked;
        commit();
      } else if (e.target.matches(".cart-qty-input")) {
        items[index].quantity = clampQty(e.target.value);
        commit();
      }
    });

    // Tick / bỏ tick "Chọn tất cả"
    selectAllEl?.addEventListener("change", () => {
      const checked = selectAllEl.checked;
      items.forEach((i) => {
        i.checked = checked;
      });
      commit();
    });

    // Chặn bấm "Thanh toán ngay" nếu chưa chọn sản phẩm nào
    checkoutBtn?.addEventListener("click", (e) => {
      if (!items.some((i) => i.checked !== false)) {
        e.preventDefault();
        alert("Vui lòng chọn ít nhất 1 sản phẩm để thanh toán.");
      }
    });

    $("#cart-clear").addEventListener("click", () => {
      if (confirm("Xóa tất cả sản phẩm trong giỏ hàng?")) {
        items = [];
        commit();
      }
    });
  }

  // Đồng bộ khi mở nhiều tab
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    items = load();
    render();
    updateBadges();
  });

  render();
  updateBadges();
})();
