(() => {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    form.reset();
    document.getElementById("contact-status").hidden = false;
  });
})();
