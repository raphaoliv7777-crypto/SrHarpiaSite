document.addEventListener("DOMContentLoaded", () => {
  const navLinks = document.querySelectorAll("#sidebar .nav-link");

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetUrl = link.getAttribute("href");
      if (!targetUrl || targetUrl === "#") return;

      navLinks.forEach((item) => {
        item.classList.remove("active");
        item.removeAttribute("aria-current");
      });

      link.classList.add("active");
      link.setAttribute("aria-current", "page");

      event.preventDefault();
      window.location.href = targetUrl;
    });
  });
});
