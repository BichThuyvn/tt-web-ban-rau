(() => {
  const panel = document.getElementById("admin-panel");
  const denied = document.getElementById("admin-denied");
  if (!panel || !denied) return;

  const user = JSON.parse(localStorage.getItem("rt_current_user") || "null");
  if (!user || user.role !== "admin") {
    denied.hidden = false;
    return;
  }

  panel.hidden = false;
  const STATUSES = [
    "Chờ xác nhận",
    "Đã xác nhận",
    "Đang giao hàng",
    "Hoàn thành",
    "Đã hủy",
  ];

  window.updateOrderStatus = (code, newStatus) => {
    if (newStatus === "Đã hủy" && !confirm(`Xác nhận hủy đơn hàng ${code}?`)) {
      renderAdmin();
      return;
    }
    const orders = JSON.parse(localStorage.getItem("rt_order_history") || "[]");
    const target = orders.find((o) => o.code === code);
    if (target && target.status !== "Đã hủy") {
      target.status = newStatus;
      if (newStatus === "Đã hủy") {
        target.cancelledBy = "Cửa hàng";
      }
      localStorage.setItem("rt_order_history", JSON.stringify(orders));
      renderAdmin();
    }
  };

  function renderAdmin() {
    const orders = JSON.parse(localStorage.getItem("rt_order_history") || "[]");
    document.getElementById("admin-count").textContent = `${orders.length} đơn`;

    const listEl = document.getElementById("admin-list");
    const emptyEl = document.getElementById("admin-empty");

    if (!orders.length) {
      emptyEl.hidden = false;
      listEl.innerHTML = "";
      return;
    }

    emptyEl.hidden = true;
    listEl.innerHTML = orders
      .map((o) => {
        const current = o.status || "Chờ xác nhận";
        const isCancelled = current === "Đã hủy";
        const cancelLabel = `Đã hủy (${o.cancelledBy || "Cửa hàng"})`;

        const statusControl = isCancelled
          ? `<span class="order-card__status is-cancelled">${cancelLabel}</span>`
          : `<select class="admin-select" onchange="updateOrderStatus('${o.code}', this.value)">
          ${STATUSES.map(
            (s) =>
              `<option value="${s}" ${s === current ? "selected" : ""}>${s}</option>`,
          ).join("")}
        </select>`;

        return `
      <div class="order-card">
        <div class="order-card__top">
          <strong>Mã đơn: ${o.code}</strong>
          ${statusControl}
        </div>
        <p class="order-card__meta">Khách: <strong>${o.phone || "—"}</strong> (${o.email || "Không email"}) · ${o.createdAt}</p>
        <p class="order-card__total">Tổng tiền: <strong>${Number(o.total).toLocaleString("vi-VN")}đ</strong> (${o.items.length} món)</p>
      </div>`;
      })
      .join("");
  }

  renderAdmin();
})();
