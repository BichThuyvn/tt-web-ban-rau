(() => {
  const root = document.querySelector(".checkout");
  if (!root) return;

  const KEY = "cart";
  const data = JSON.parse(document.getElementById("co-data").textContent);
  const nf = new Intl.NumberFormat("vi-VN");
  const vnd = (n) => nf.format(Math.round(n)) + "đ";
  const $ = (sel, scope = document) => scope.querySelector(sel);

  const BASE = window.location.pathname.startsWith("/tt-web-ban-rau")
    ? "/tt-web-ban-rau"
    : "";
  const withBase = (path) => {
    if (!path || /^(https?:|data:|blob:)/.test(path)) return path;
    const clean = path.startsWith("/") ? path : `/${path}`;
    return BASE && !clean.startsWith(BASE) ? `${BASE}${clean}` : clean;
  };

  const form = $("#co-form");
  const el = form.elements;

  // ---------- Giỏ hàng: chỉ lấy các sản phẩm đã tick chọn mua ----------
  const load = () => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(v) ? v.filter((i) => i.checked !== false) : [];
    } catch {
      return [];
    }
  };

  // "500g" -> 0.5, "1kg" -> 1, "2kg" -> 2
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

  // ---------- Combo / đơn vị ----------
  const isComboItem = (i) =>
    i?.type === "combo" ||
    i?.isCombo === true ||
    /^(combo|set)[-_]/i.test(String(i?.id || i?.slug || i?.sku || ""));

  const unitLabelOf = (i) => i?.unit || (isComboItem(i) ? "combo" : "kg");

  const qtyOf = (i) =>
    isComboItem(i) ? Math.max(1, Number(i.quantity) || 1) : kgOf(i);

  const lineTotalOf = (i) => Number(i.price || 0) * qtyOf(i);

  let items = load();
  let coupon = null;

  // ---------- Hiển thị danh sách sản phẩm ----------
  function renderItems() {
    const list = $("#co-items");
    const tpl = $("#co-item-tpl");

    list.replaceChildren(
      ...items.map((item) => {
        const li = tpl.content.firstElementChild.cloneNode(true);
        const img = $("img", li);
        img.src = withBase(item.image || "");
        img.alt = item.name;

        $(".co-item-name", li).textContent = item.name;

        const sku = $(".co-item-sku", li);
        if (item.sku) sku.textContent = `Mã: ${item.sku}`;
        else sku.remove();

        const combo = isComboItem(item);
        const unit = unitLabelOf(item);
        const qty = qtyOf(item);

        $(".co-item-qty", li).textContent = `${nf.format(qty)} ${unit}`;
        $(".co-item-price", li).textContent = combo
          ? `${vnd(item.price)}/${unit}`
          : `${vnd(item.price)}/kg`;
        $(".co-item-total", li).textContent = vnd(lineTotalOf(item));
        return li;
      }),
    );
  }

  // ---------- Tính tiền ----------
  const subtotalOf = () => items.reduce((s, i) => s + lineTotalOf(i), 0);
  const currentMethod = () =>
    data.shippingMethods.find((m) => m.id === el.shipping.value);
  const feeOf = (m, subtotal) =>
    m.freeFrom != null && subtotal >= m.freeFrom ? 0 : m.fee;
  //giảm giá
  const discountOf = (subtotal) => {
    if (!coupon) return 0;
    return coupon.type === "percent"
      ? Math.round((subtotal * coupon.value) / 100)
      : Math.min(coupon.value, subtotal);
  };

  function totals() {
    const subtotal = subtotalOf();
    const method = currentMethod();
    const shipping = feeOf(method, subtotal);
    const discount = discountOf(subtotal);
    return {
      subtotal,
      method,
      shipping,
      discount,
      total: Math.max(0, subtotal + shipping - discount),
    };
  }

  function update() {
    const { subtotal, method, shipping, discount, total } = totals();

    $("#co-count").textContent = items.length;
    $("#co-subtotal").textContent = vnd(subtotal);
    $("#co-ship-name").textContent = method.name;
    $("#co-shipping").textContent = shipping ? vnd(shipping) : "Miễn phí";

    data.shippingMethods.forEach((m) => {
      const fee = feeOf(m, subtotal);
      const node = $(`[data-fee-for="${m.id}"]`);
      node.textContent = fee ? vnd(fee) : "Miễn phí";
      node.classList.toggle("is-free", fee === 0);
    });

    $("#co-discount-row").hidden = !discount;
    if (discount) {
      $("#co-discount-code").textContent = coupon.code;
      $("#co-discount").textContent = "−" + vnd(discount);
    }

    const box = $("#co-free");
    box.hidden = method.freeFrom == null;
    if (method.freeFrom != null) {
      const remain = method.freeFrom - subtotal;
      const reached = remain <= 0;
      const pct = Math.min(100, (subtotal / method.freeFrom) * 100);

      $("#co-free-text").innerHTML = reached
        ? "Bạn đã được <strong>miễn phí vận chuyển</strong>"
        : `Mua thêm <strong>${vnd(remain)}</strong> để được miễn phí vận chuyển`;
      $("#co-progress-bar").style.width = pct + "%";
      $("#co-progress").setAttribute("aria-valuenow", Math.round(pct));
      $("#co-free-now").textContent = vnd(subtotal);
      $("#co-free-goal").textContent = `Miễn phí từ ${vnd(method.freeFrom)}`;
      box.classList.toggle("is-reached", reached);
    }

    $("#co-total").textContent = vnd(total);
    document
      .querySelectorAll("[data-total]")
      .forEach((n) => (n.textContent = vnd(total)));

    $("#co-saving").hidden = !discount;
    if (discount) $("#co-saved").textContent = vnd(discount);
  }

  function refresh() {
    const hasItems = items.length > 0;
    form.hidden = !hasItems;
    $("#co-empty").hidden = hasItems;
    if (hasItems) {
      renderItems();
      update();
    }
  }

  // ---------- Mã giảm giá ----------
  const couponInput = $("#coupon-input");
  const couponBtn = $("#coupon-apply");
  const couponMsg = $("#coupon-msg");

  function showCouponMsg(text, ok) {
    couponMsg.textContent = text;
    couponMsg.classList.toggle("is-ok", ok);
    couponMsg.hidden = !text;
  }

  function toggleCoupon() {
    if (coupon) {
      coupon = null;
      couponInput.value = "";
      couponInput.readOnly = false;
      couponBtn.textContent = "Áp dụng";
      showCouponMsg("", false);
      update();
      return;
    }

    const code = couponInput.value.trim().toUpperCase();
    if (!code) return showCouponMsg("Vui lòng nhập mã giảm giá", false);

    const found = data.coupons.find((c) => c.code === code);
    if (!found) return showCouponMsg("Mã giảm giá không hợp lệ", false);

    coupon = found;
    couponInput.value = found.code;
    couponInput.readOnly = true;
    couponBtn.textContent = "Bỏ mã";
    showCouponMsg(`Đã áp dụng mã ${found.code}: ${found.label}`, true);
    update();
  }

  couponBtn.addEventListener("click", toggleCoupon);
  couponInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      toggleCoupon();
    }
  });

  // ---------- Địa chỉ: Tỉnh/Thành phố -> Phường/Xã ----------
  const DATA_URL = `${BASE}/assets/data`;
  const wardCache = {};

  function fillSelect(select, options, placeholder) {
    select.replaceChildren(
      new Option(placeholder, ""),
      ...options.map((o) => new Option(o.name, o.code)),
    );
    select.disabled = options.length === 0;
  }

  async function loadJSON(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error("HTTP " + res.status);
    return res.json();
  }

  async function loadProvinces() {
    try {
      fillSelect(
        el.province,
        await loadJSON(`${DATA_URL}/provinces.json`),
        "Chọn Tỉnh/Thành phố",
      );
    } catch {
      el.province.replaceChildren(
        new Option("Không tải được danh sách, hãy tải lại trang", ""),
      );
    }
  }

  el.province.addEventListener("change", async () => {
    const code = el.province.value;
    fillSelect(el.ward, [], code ? "Đang tải..." : "Chọn Tỉnh/Thành phố trước");
    if (!code) return;

    try {
      wardCache[code] ||= await loadJSON(`${DATA_URL}/wards/${code}.json`);
      if (el.province.value === code)
        fillSelect(el.ward, wardCache[code], "Chọn Phường/Xã");
    } catch {
      el.ward.replaceChildren(
        new Option("Không tải được, hãy chọn lại tỉnh", ""),
      );
    }
  });

  // ---------- Kiểm tra dữ liệu nhập ----------
  const rules = {
    fullName: (v) => v.trim().length >= 2 || "Vui lòng nhập họ và tên",
    phone: (v) =>
      /^(0\d{9}|\+?84\d{9})$/.test(v.replace(/[\s.\-]/g, "")) ||
      "Số điện thoại không hợp lệ",
    email: (v) =>
      !v.trim() ||
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ||
      "Email không hợp lệ",
    province: (v) => !!v || "Vui lòng chọn Tỉnh/Thành phố",
    ward: (v) => !!v || "Vui lòng chọn Phường/Xã",
    address: (v) => v.trim().length >= 5 || "Vui lòng nhập địa chỉ cụ thể",
  };

  function check(name) {
    const field = el[name];
    const result = rules[name](field.value);
    const message = result === true ? "" : result;
    const err = $(`[data-for="${name}"]`);
    err.textContent = message;
    err.hidden = !message;
    field.setAttribute("aria-invalid", message ? "true" : "false");
    return !message;
  }

  function validate() {
    let firstBad = null;
    Object.keys(rules).forEach((name) => {
      if (!check(name) && !firstBad) firstBad = el[name];
    });
    return firstBad;
  }

  Object.keys(rules).forEach((name) => {
    el[name].addEventListener("blur", () => check(name));
    el[name].addEventListener("input", () => {
      if (el[name].getAttribute("aria-invalid") === "true") check(name);
    });
  });

  // ---------- Đếm ký tự ghi chú ----------
  el.note.addEventListener("input", () => {
    $("#note-count").textContent = el.note.value.length;
  });

  // ---------- Đổi phương thức vận chuyển ----------
  form.addEventListener("change", (e) => {
    if (e.target.name === "shipping") update();
  });

  // ---------- Đặt hàng ----------
  const submitBtn = $("#co-submit");
  const errorBox = $("#co-error");

  function buildOrder() {
    const t = totals();
    return {
      customer: {
        name: el.fullName.value.trim(),
        phone: el.phone.value.trim(),
        email: el.email.value.trim(),
        province: el.province.value,
        provinceName: el.province.selectedOptions[0]?.text || "",
        ward: el.ward.value,
        wardName: el.ward.selectedOptions[0]?.text || "",
        address: el.address.value.trim(),
      },
      shippingMethod: t.method.id,
      paymentMethod: el.payment.value,
      note: el.note.value.trim(),
      coupon: coupon ? coupon.code : null,
      items: items.map((i) => ({
        sku: i.sku,
        name: i.name,
        unit: unitLabelOf(i),
        weight: isComboItem(i) ? null : i.weight,
        quantity: qtyOf(i),
        price: i.price,
      })),
      clientTotals: {
        subtotal: t.subtotal,
        shipping: t.shipping,
        discount: t.discount,
        total: t.total,
      },
    };
  }

  async function sendOrder(order) {
    const url = root.dataset.endpoint;
    if (!url) return { code: "DH" + String(Date.now()).slice(-8) };

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const json = await res.json().catch(() => ({}));
    return { code: json.code || json.id || "" };
  }

  function saveSummary(code, order) {
    const t = totals();
    const c = order.customer;
    const pay = data.paymentMethods.find((m) => m.id === order.paymentMethod);
    const summary = {
      code,
      createdAt: new Date().toISOString(),
      customer: {
        name: c.name,
        phone: c.phone,
        email: c.email,
        fullAddress: [c.address, c.wardName, c.provinceName]
          .filter(Boolean)
          .join(", "),
      },
      shippingName: t.method.name,
      paymentMethod: order.paymentMethod,
      paymentName: pay ? pay.name : order.paymentMethod,
      note: order.note,
      coupon: order.coupon,
      items: items.map((i) => ({
        name: i.name,
        image: i.image,
        price: i.price,
        unit: unitLabelOf(i),
        quantity: qtyOf(i),
        kg: isComboItem(i) ? 0 : kgOf(i),
      })),
      totals: {
        subtotal: t.subtotal,
        shipping: t.shipping,
        discount: t.discount,
        total: t.total,
      },
    };
    try {
      sessionStorage.setItem("lastOrder", JSON.stringify(summary));

      const history = JSON.parse(
        localStorage.getItem("rt_order_history") || "[]",
      );
      history.unshift({
        code: summary.code,
        createdAt: new Date().toLocaleString("vi-VN"),
        email: c.email,
        phone: c.phone,
        items: summary.items,
        total: summary.totals.total,
        status: "Chờ xác nhận",
      });
      localStorage.setItem("rt_order_history", JSON.stringify(history));
    } catch {}
  }

  function setBusy(busy) {
    submitBtn.disabled = busy;
    $(".co-submit-text").textContent = busy ? "Đang xử lý..." : "Đặt hàng ngay";
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!items.length) return;

    const firstBad = validate();
    if (firstBad) {
      firstBad.focus();
      return;
    }

    errorBox.hidden = true;
    setBusy(true);
    try {
      const order = buildOrder();
      const result = await sendOrder(order);
      saveSummary(result.code, order);

      const allCart = JSON.parse(localStorage.getItem(KEY) || "[]");
      const remaining = allCart.filter((i) => i.checked === false);
      if (remaining.length) {
        localStorage.setItem(KEY, JSON.stringify(remaining));
      } else {
        localStorage.removeItem(KEY);
      }

      location.href = `${BASE}/dat-hang-thanh-cong/?code=${encodeURIComponent(result.code)}`;
    } catch {
      errorBox.textContent =
        "Không gửi được đơn hàng. Vui lòng thử lại sau ít phút.";
      errorBox.hidden = false;
      setBusy(false);
    }
  });

  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    items = load();
    refresh();
  });

  try {
    const currentUser = JSON.parse(
      localStorage.getItem("rt_current_user") || "null",
    );
    if (currentUser) {
      if (!el.fullName.value && currentUser.fullName)
        el.fullName.value = currentUser.fullName;
      if (!el.phone.value && currentUser.phone)
        el.phone.value = currentUser.phone;
      if (!el.email.value && currentUser.email)
        el.email.value = currentUser.email;
    }
  } catch {}

  loadProvinces();
  refresh();
})();
