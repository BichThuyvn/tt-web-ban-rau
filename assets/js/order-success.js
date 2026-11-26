(() => {
  const root = document.getElementById("os-root");
  if (!root) return;

  const nf = new Intl.NumberFormat("vi-VN");
  const vnd = (n) => nf.format(Math.round(Number(n) || 0)) + "đ";
  const $ = (sel, scope = document) => scope.querySelector(sel);
  const setText = (sel, text) => {
    const n = $(sel);
    if (n) n.textContent = text;
  };

  // Mã đơn hàng: lấy từ URL, chỉ giữ ký tự an toàn
  const params = new URLSearchParams(location.search);
  const code = (params.get("code") || "")
    .replace(/[^A-Za-z0-9_-]/g, "")
    .slice(0, 32);

  // Dữ liệu đơn do trang thanh toán lưu lại
  let order = null;
  try {
    const saved = JSON.parse(sessionStorage.getItem("lastOrder"));
    if (saved && (!code || saved.code === code)) order = saved;
  } catch {}

  const finalCode = code || (order && order.code) || "";

  // Lời cảm ơn
  if (finalCode) {
    $("#os-code-box").hidden = false;
    setText("#os-code", finalCode);
    document
      .querySelectorAll("[data-os-code-text]")
      .forEach((n) => (n.textContent = finalCode));
  }

  if (order) {
    const first = order.customer.name.trim().split(/\s+/).pop();
    setText(
      "#os-lead",
      `Cảm ơn ${first || "bạn"} đã tin tưởng và mua rau sạch của chúng tôi.`,
    );

    if (order.customer.email) {
      $("#os-email-note").hidden = false;
      setText("#os-email", order.customer.email);
    }

    // Tiền
    const t = order.totals;
    document
      .querySelectorAll("[data-os-total]")
      .forEach((n) => (n.textContent = vnd(t.total)));
    setText("#os-subtotal", vnd(t.subtotal));
    setText("#os-shipping", t.shipping ? vnd(t.shipping) : "Miễn phí");
    if (t.discount) {
      $("#os-discount-row").hidden = false;
      setText("#os-discount-code", order.coupon || "");
      setText("#os-discount", "−" + vnd(t.discount));
    }

    // Sản phẩm
    const list = $("#os-items");
    list.replaceChildren(
      ...order.items.map((i) => {
        const li = document.createElement("li");
        li.className = "os-item";

        const media = document.createElement("div");
        media.className = "os-item-media";
        if (i.image) {
          const img = document.createElement("img");
          img.src = i.image;
          img.alt = i.name;
          media.append(img);
        }

        const info = document.createElement("div");
        info.className = "os-item-info";
        const name = document.createElement("h3");
        name.textContent = i.name;
        const meta = document.createElement("p");
        meta.textContent = `${nf.format(i.kg)} kg × ${vnd(i.price)}/kg`;
        info.append(name, meta);

        const total = document.createElement("p");
        total.className = "os-item-total";
        total.textContent = vnd(i.price * i.kg);

        li.append(media, info, total);
        return li;
      }),
    );

    // Thông tin giao nhận
    setText("#os-name", order.customer.name);
    setText("#os-phone", order.customer.phone);
    setText("#os-address", order.customer.fullAddress);
    setText("#os-ship-method", order.shippingName);
    setText("#os-pay-method", order.paymentName);
    if (order.note) {
      $("#os-note-row").hidden = false;
      setText("#os-note", order.note);
    }

    // Hướng dẫn theo phương thức thanh toán
    const panel = $(`[data-pay="${order.paymentMethod}"]`);
    if (panel) {
      panel.hidden = false;
      $("#os-pay").hidden = false;
    }
    $("#os-detail").hidden = false;
  }

  if (!order) $(".os-inner").classList.add("is-bare");

  // Sao chép
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.append(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch {}
      ta.remove();
      return ok;
    }
  }

  root.addEventListener("click", async (e) => {
    const btn = e.target.closest(".os-copy");
    if (!btn) return;

    let source = null;
    if (btn.dataset.copyTarget)
      source = document.getElementById(btn.dataset.copyTarget);
    else if (btn.dataset.copyTargetClass)
      source = btn.parentElement.querySelector(
        `[${btn.dataset.copyTargetClass}]`,
      );
    if (!source) return;

    const ok = await copy(source.textContent.trim());
    const old = btn.dataset.label || btn.textContent;
    btn.dataset.label = old;
    btn.textContent = ok ? "Đã sao chép" : "Không sao chép được";
    btn.classList.toggle("is-done", ok);
    clearTimeout(btn.timer);
    btn.timer = setTimeout(() => {
      btn.textContent = old;
      btn.classList.remove("is-done");
    }, 1800);
  });
})();
