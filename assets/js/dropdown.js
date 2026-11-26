(() => {
  // Bỏ dấu để tìm "dich vong" ra "Dịch Vọng"
  const strip = (s) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/gi, "d")
      .toLowerCase();

  let uid = 0;

  function enhance(select) {
    const rows = Number(select.dataset.rows) || 6; // số dòng hiện ra khi bấm
    const id = "dd" + ++uid;

    // Bọc select, ẩn nó đi nhưng vẫn giữ trong form
    const wrap = document.createElement("div");
    wrap.className = "dd";
    select.before(wrap);
    wrap.append(select);
    select.classList.add("dd-native");
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");

    // Nút hiển thị giá trị đang chọn
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dd-btn";
    btn.setAttribute("aria-haspopup", "listbox");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", id);
    const label = document.querySelector(`label[for="${select.id}"]`);
    if (label) {
      label.id ||= id + "-label";
      btn.setAttribute("aria-labelledby", label.id);
    }
    const btnText = document.createElement("span");
    btnText.className = "dd-text";
    btn.append(btnText);

    // Khung danh sách
    const panel = document.createElement("div");
    panel.className = "dd-panel";
    panel.hidden = true;

    const search = document.createElement("input");
    search.type = "text";
    search.className = "dd-search";
    search.placeholder = "Gõ để tìm...";
    search.autocomplete = "off";
    search.setAttribute("aria-label", "Tìm trong danh sách");

    const list = document.createElement("ul");
    list.className = "dd-list";
    list.setAttribute("data-lenis-prevent", "");
    list.id = id;
    list.setAttribute("role", "listbox");
    list.style.setProperty("--rows", rows);

    const empty = document.createElement("p");
    empty.className = "dd-empty";
    empty.textContent = "Không tìm thấy kết quả";
    empty.hidden = true;

    panel.append(search, list, empty);
    wrap.append(btn, panel);

    let items = [];
    let active = null;
    const visible = () => items.filter((li) => !li.hidden);

    // Cuộn danh sách để dòng đang chọn nằm trong khung (không cuộn cả trang)
    function reveal(li) {
      const top = li.offsetTop;
      const bottom = top + li.offsetHeight;
      if (top < list.scrollTop) list.scrollTop = top;
      else if (bottom > list.scrollTop + list.clientHeight)
        list.scrollTop = bottom - list.clientHeight;
    }

    function setActive(li, scroll = true) {
      items.forEach((x) => x.classList.remove("is-active"));
      active = li || null;
      if (li) {
        li.classList.add("is-active");
        if (scroll) reveal(li);
      }
    }

    function filter(q) {
      const k = strip(q.trim());
      let shown = 0;
      items.forEach((li) => {
        const ok = !k || li.dataset.search.includes(k);
        li.hidden = !ok;
        if (ok) shown++;
      });
      empty.hidden = shown > 0;
    }

    // Cập nhật nút theo trạng thái của select
    function sync() {
      const opt = select.selectedOptions[0];
      const has = !!opt && opt.value !== "";
      const first = select.options[0];
      btnText.textContent = has
        ? opt.text
        : first && first.value === ""
          ? first.text
          : "Chọn";
      btn.classList.toggle("is-placeholder", !has);
      items.forEach((li) =>
        li.setAttribute(
          "aria-selected",
          String(has && li.dataset.value === opt.value),
        ),
      );
      btn.disabled = select.disabled;
      btn.setAttribute(
        "aria-invalid",
        String(select.getAttribute("aria-invalid") === "true"),
      );
    }

    // Dựng lại danh sách khi các <option> thay đổi
    function rebuild() {
      const opts = [...select.options].filter((o) => o.value !== "");
      list.replaceChildren(
        ...opts.map((o, i) => {
          const li = document.createElement("li");
          li.className = "dd-opt";
          li.id = `${id}-${i}`;
          li.setAttribute("role", "option");
          li.dataset.value = o.value;
          li.dataset.search = strip(o.text);
          li.textContent = o.text;
          li.title = o.text;
          return li;
        }),
      );
      items = [...list.children];
      search.hidden = items.length <= 8; // ít dòng thì không cần ô tìm
      filter("");
      sync();
    }

    function open() {
      if (btn.disabled || !panel.hidden) return;
      panel.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      search.value = "";
      filter("");

      // Hết chỗ phía dưới thì mở lên trên
      const rect = wrap.getBoundingClientRect();
      const need = panel.offsetHeight + 12;
      panel.classList.toggle(
        "is-up",
        window.innerHeight - rect.bottom < need && rect.top > need,
      );

      const selected = items.find(
        (li) => li.getAttribute("aria-selected") === "true",
      );
      setActive(selected || visible()[0], false);
      if (selected)
        list.scrollTop = Math.max(
          0,
          selected.offsetTop - list.clientHeight / 2,
        );
      if (!search.hidden) search.focus({ preventScroll: true });
    }

    function close(refocus) {
      if (panel.hidden) return;
      panel.hidden = true;
      btn.setAttribute("aria-expanded", "false");
      if (refocus) btn.focus();
    }

    function choose(li) {
      select.value = li.dataset.value;
      select.dispatchEvent(new Event("change", { bubbles: true })); // để checkout-page.js biết
      sync();
      close(true);
    }

    // Chuột
    btn.addEventListener("click", () => (panel.hidden ? open() : close(false)));
    list.addEventListener("click", (e) => {
      const li = e.target.closest(".dd-opt");
      if (li) choose(li);
    });
    list.addEventListener("mousemove", (e) => {
      const li = e.target.closest(".dd-opt");
      if (li && li !== active) setActive(li, false);
    });
    document.addEventListener("pointerdown", (e) => {
      if (!wrap.contains(e.target)) close(false);
    });

    // Gõ để lọc
    search.addEventListener("input", () => {
      filter(search.value);
      setActive(visible()[0]);
      list.scrollTop = 0;
    });

    // Bàn phím
    wrap.addEventListener("keydown", (e) => {
      if (panel.hidden) {
        if (
          e.target === btn &&
          ["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)
        ) {
          e.preventDefault();
          open();
        }
        return;
      }
      const vis = visible();
      const idx = vis.indexOf(active);
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setActive(vis[Math.min(idx + 1, vis.length - 1)]);
          break;
        case "ArrowUp":
          e.preventDefault();
          setActive(vis[Math.max(idx - 1, 0)]);
          break;
        case "Home":
          if (e.target !== search) {
            e.preventDefault();
            setActive(vis[0]);
          }
          break;
        case "End":
          if (e.target !== search) {
            e.preventDefault();
            setActive(vis[vis.length - 1]);
          }
          break;
        case "Enter":
          e.preventDefault();
          if (active) choose(active);
          break;
        case " ":
          if (e.target === btn) {
            e.preventDefault();
            if (active) choose(active);
          }
          break;
        case "Escape":
          e.preventDefault();
          close(true);
          break;
        case "Tab":
          close(false);
          break;
      }
    });

    // Khi code khác focus vào select (ví dụ báo lỗi) thì chuyển focus sang nút
    select.addEventListener("focus", () => btn.focus());
    select.addEventListener("change", sync);

    // Theo dõi select: đổi danh sách, bật/tắt, báo lỗi
    new MutationObserver(rebuild).observe(select, { childList: true });
    new MutationObserver(sync).observe(select, {
      attributes: true,
      attributeFilter: ["disabled", "aria-invalid"],
    });

    rebuild();
  }

  document.querySelectorAll("select[data-dropdown]").forEach(enhance);
})();
