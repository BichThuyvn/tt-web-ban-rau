// Khởi tạo cuộn mượt toàn trang (Lenis)
let lenis = null;
if (
  typeof Lenis !== "undefined" &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  lenis = new Lenis({
    duration: 1.15, // Độ trôi mượt (1.0 - 1.2 là vừa tự nhiên, không bị trễ)
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.5,
  });
  // vòng lặp cđ
  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
}
// end cuộn mượt

const menuToggle = document.getElementById("menuToggle");
const menuClose = document.getElementById("menuClose");
const menuOverlay = document.getElementById("menuOverlay");
const mobileMenu = document.getElementById("mobileMenu");

function openMenu() {
  mobileMenu.classList.add("active");
  menuOverlay.classList.add("active");
  document.body.style.overflow = "hidden"; // Ngăn cuộn trang khi menu đang mở
  lenis?.stop();
}

function closeMenu() {
  mobileMenu.classList.remove("active");
  menuOverlay.classList.remove("active");
  document.body.style.overflow = "";
  lenis?.start();
}

// Mở menu khi bấm vào nút 3 gạch
menuToggle.addEventListener("click", openMenu);

// Đóng menu khi bấm nút đóng hoặc bấm ra ngoài màn hình mờ
menuClose.addEventListener("click", closeMenu);
menuOverlay.addEventListener("click", closeMenu);

// Xử lý tìm kiếm trên Header
const searchBox = document.querySelector(".search-box");
if (searchBox) {
  const searchInput = searchBox.querySelector(".search-input");
  const searchIcon = searchBox.querySelector("svg");

  function handleSearch() {
    const keyword = searchInput.value.trim(); //xóa khoẳng trắng 2 đầu
    if (!keyword) {
      searchInput.focus(); //đặt trỏ chuột vào ô nhập liệu
      return;
    }
    const base = window.location.pathname.startsWith("/tt-web-ban-rau")
      ? "/tt-web-ban-rau"
      : "";
    window.location.href = `${base}/san-pham/?q=${encodeURIComponent(keyword)}`;
  }

  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  });

  if (searchIcon) {
    searchIcon.style.cursor = "pointer";
    searchIcon.addEventListener("click", (e) => {
      e.stopPropagation(); //Chặn không cho cú click này "truyền" lên tới document
      // Nếu đang ở mobile (< 992px) và ô tìm kiếm chưa mở thì bung ra trước
      if (window.innerWidth < 992 && !searchBox.classList.contains("is-open")) {
        searchBox.classList.add("is-open");
        searchInput.focus();
        return;
      }
      handleSearch();
    });
  }

  // Bấm ra ngoài thì thu gọn ô tìm kiếm trên mobile
  document.addEventListener("click", (e) => {
    if (window.innerWidth < 992 && !searchBox.contains(e.target)) {
      searchBox.classList.remove("is-open");
    }
  });
}

// Hiệu ứng xuất hiện nhẹ nhàng khi cuộn trang
document.addEventListener("DOMContentLoaded", () => {
  // 1. Hero xuất hiện ngay khi tải trang
  document
    .querySelectorAll(".hero-eyebrow, .hero-title, .hero-desc, .hero-btn")
    .forEach((el, index) => {
      el.setAttribute("data-animate", "fadeUp");
      el.style.setProperty("--delay", `${index * 0.1}s`);
    });

  // 2. Các khối nội dung & thẻ xuất hiện lần lượt khi cuộn tới
  const groups = [
    ".features-inner .feature-item",
    ".categories-list li",
    ".products-list .product-card",
    ".shop-grid .product-card",
    ".reviews-list .review-card",
    ".news-grid .news-card",
    ".farm-content, .farm-photos, .farm-slogan",
    ".article-box",
  ];

  groups.forEach((selector) => {
    document.querySelectorAll(selector).forEach((el, index) => {
      el.setAttribute("data-animate", "fadeUp");
      // Xoay vòng độ trễ tối đa 4 cột (0s -> 0.24s) để các hàng dưới không phải chờ lâu
      el.style.setProperty("--delay", `${(index % 4) * 0.08}s`);
    });
  });

  //tìm all pt có hiệu ứng chuyển động
  const targets = document.querySelectorAll("[data-animate]");
  if (!targets.length) return; //

  //theo dõi phần tử xh trong khung nhìn
  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  //tạo bộ theo dõi
  const observer = new IntersectionObserver(
    (entries, obs) => {
      //ds thẻ vừa thay đổi trạng thái
      entries.forEach((entry) => {
        //kt có nằm trong vùng nhìn thấy
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target); //ngừng theo dõi
      });
    },
    {
      threshold: 0.12, //phần dt mh kích hoạt
      rootMargin: "0px 0px -30px 0px", //lướt 30 px thì cuộn lên
    },
  );

  targets.forEach((el) => observer.observe(el)); //đưa pt vào bộ theo dõi
});

// combo
document.querySelectorAll(".cm-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const combo = {
      id: btn.dataset.comboId,
      name: btn.dataset.comboName,
      price: Number(btn.dataset.comboPrice),
      qty: 1,
    };

    // Nếu dự án của bạn đã có hàm addToCart(), gọi lại ở đây:
    if (typeof window.addToCart === "function") {
      window.addToCart(combo);
    }

    const originalText = btn.textContent;
    btn.classList.add("is-added");
    btn.textContent = "✓ Đã thêm";

    const toast = document.createElement("div");
    toast.className = "cm-toast";
    toast.textContent = `Đã thêm "${combo.name}" vào giỏ hàng`;
    document.body.appendChild(toast);

    setTimeout(() => {
      btn.classList.remove("is-added");
      btn.textContent = originalText;
      toast.remove();
    }, 1800);
  });
});
document.addEventListener("click", (e) => {
  if (e.target.closest(".cm-btn") || e.target.closest("a")) return;
  const card = e.target.closest(".cm-card[data-detail-url]");
  if (!card) return;
  window.location.href = card.dataset.detailUrl;
});
