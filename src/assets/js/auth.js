(() => {
  const USERS_KEY = "rt_users";
  const SESSION_KEY = "rt_current_user";
  const ORDERS_KEY = "rt_order_history";

  // Tài khoản Admin mặc định
  const DEFAULT_ADMIN = {
    id: 1,
    fullName: "Quản trị viên Rau Tươi",
    phone: "0935947144",
    email: "admin@rautuoi.vn",
    password: "123456",
    role: "admin",
  };

  const getUsers = () => {
    const list = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    if (!list.some((u) => u.email === DEFAULT_ADMIN.email)) {
      list.unshift(DEFAULT_ADMIN);
      localStorage.setItem(USERS_KEY, JSON.stringify(list));
    }
    return list;
  };

  const getCurrentUser = () =>
    JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  const getOrders = () => JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");

  // Chuyển tab Đăng nhập / Đăng ký
  document.querySelectorAll(".auth-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document
        .querySelectorAll(".auth-tab")
        .forEach((t) => t.classList.remove("is-active"));
      tab.classList.add("is-active");
      const isLogin = tab.dataset.tab === "login";
      document.getElementById("login-form").hidden = !isLogin;
      document.getElementById("register-form").hidden = isLogin;
    });
  });

  // Xử lý Đăng ký
  document.getElementById("register-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const fullName = fd.get("fullName").trim();
    const phone = fd.get("phone").trim();
    const email = fd.get("email").trim().toLowerCase();
    const password = fd.get("password");
    const errEl = document.getElementById("register-err");

    const users = getUsers();
    if (users.some((u) => u.email === email || u.phone === phone)) {
      errEl.textContent = "Email hoặc số điện thoại đã được đăng ký.";
      errEl.hidden = false;
      return;
    }

    const newUser = {
      id: Date.now(),
      fullName,
      phone,
      email,
      password,
      role: "customer",
    };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));
    renderAccountPage();
  });

  // Xử lý Đăng nhập
  document.getElementById("login-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const identifier = fd.get("identifier").trim().toLowerCase();
    const password = fd.get("password");
    const errEl = document.getElementById("login-err");

    const user = getUsers().find(
      (u) =>
        (u.email === identifier || u.phone === identifier) &&
        u.password === password,
    );

    if (!user) {
      errEl.textContent = "Sai tài khoản hoặc mật khẩu.";
      errEl.hidden = false;
      return;
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    renderAccountPage();
  });

  // Đăng xuất
  document.getElementById("btn-logout")?.addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    renderAccountPage();
  });

  // Hủy đơn hàng (chỉ hủy được khi đang "Chờ xác nhận")
  window.cancelOrder = (code) => {
    if (!confirm(`Bạn có chắc muốn hủy đơn hàng ${code} không?`)) return;
    const orders = getOrders();
    const target = orders.find((o) => o.code === code);
    const cancellable = ["Chờ xác nhận", "Đã xác nhận"];
    if (target && cancellable.includes(target.status || "Chờ xác nhận")) {
      target.status = "Đã hủy";
      target.cancelledBy = "Khách hàng";
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
      renderAccountPage();
    }
  };

  // Hiển thị giao diện theo trạng thái đăng nhập + Lịch sử đơn hàng
  function renderAccountPage() {
    const guestBox = document.getElementById("auth-guest");
    const memberBox = document.getElementById("auth-member");
    if (!guestBox || !memberBox) return;

    const user = getCurrentUser();
    if (!user) {
      guestBox.hidden = false;
      memberBox.hidden = true;
      return;
    }

    guestBox.hidden = true;
    memberBox.hidden = false;
    document.getElementById("mb-name").textContent = user.fullName;
    document.getElementById("mb-phone").textContent = user.phone;
    document.getElementById("mb-email").textContent = user.email;

    // Nếu là Admin thì hiện nút sang trang duyệt đơn
    let adminLink = document.getElementById("mb-admin-link");
    if (user.role === "admin") {
      // Nếu là Admin thì hiện nút sang trang duyệt đơn
      const base = window.location.pathname.startsWith("/tt-web-ban-rau")
        ? "/tt-web-ban-rau"
        : "";
      let adminLink = document.getElementById("mb-admin-link");
      const logoutBtn = document.getElementById("btn-logout");

      if (user.role === "admin") {
        if (!adminLink) {
          adminLink = document.createElement("a");
          adminLink.id = "mb-admin-link";
          adminLink.href = `${base}/admin/`;
          adminLink.className =
            "pd-btn pd-btn--primary w-full no-underline text-center";
          adminLink.style.marginBottom = "10px";
          adminLink.textContent = "Trang duyệt đơn (Admin)";
          logoutBtn.before(adminLink);
        }
      } else if (adminLink) {
        adminLink.remove();
      }
    } else if (adminLink) {
      adminLink.remove();
    }

    const myOrders = getOrders().filter(
      (o) => o.email?.toLowerCase() === user.email || o.phone === user.phone,
    );

    const listEl = document.getElementById("order-history-list");
    const emptyEl = document.getElementById("order-history-empty");

    if (!myOrders.length) {
      emptyEl.hidden = false;
      listEl.innerHTML = "";
      return;
    }

    emptyEl.hidden = true;
    listEl.innerHTML = myOrders
      .map((o) => {
        const status = o.status || "Chờ xác nhận";
        const isCancelled = status === "Đã hủy";
        const statusLabel =
          isCancelled && o.cancelledBy ? `Đã hủy (${o.cancelledBy})` : status;
        const canCancel = ["Chờ xác nhận", "Đã xác nhận"].includes(status);
        return `
        <div class="order-card">
          <div class="order-card__top">
            <strong>Mã đơn: ${o.code}</strong>
            <span class="order-card__status ${isCancelled ? "is-cancelled" : ""}">${statusLabel}</span>
          </div>
          <p class="order-card__meta">Ngày đặt: ${o.createdAt} · ${o.items.length} sản phẩm</p>
          <div class="order-card__bottom">
            <p class="order-card__total">Tổng tiền: <strong>${Number(o.total).toLocaleString("vi-VN")}đ</strong></p>
            ${
              canCancel
                ? `<button type="button" class="btn-cancel-order" onclick="cancelOrder('${o.code}')">Hủy đơn</button>`
                : ""
            }
          </div>
        </div>`;
      })
      .join("");
  }

  getUsers(); // Khởi tạo sẵn tài khoản admin
  renderAccountPage();
})();
