/**
 * Navegação: drawer no mobile e destaque da seção atual no menu.
 * A aparência (drawer ou menu fixo) é decidida só pelo CSS.
 */

/** Deve ser igual ao breakpoint de desktop em style.css. */
const DESKTOP_QUERY = "(min-width: 64rem)";

/** Liga a abertura e o fechamento do drawer. */
export function initDrawer() {
  const sidebar = document.querySelector("#sidebar");
  const openButton = document.querySelector("[data-drawer-open]");
  const closeButton = document.querySelector("[data-drawer-close]");
  const backdrop = document.querySelector("[data-drawer-backdrop]");
  const background = document.querySelectorAll("[data-drawer-background]");

  const isOpen = () => document.documentElement.classList.contains("drawer-open");

  /** @param {boolean} open */
  function setOpen(open) {
    document.documentElement.classList.toggle("drawer-open", open);
    openButton.setAttribute("aria-expanded", String(open));
    // inert prende o foco no drawer: o conteúdo atrás dele sai da tabulação e da leitura de tela.
    background.forEach((element) => {
      element.inert = open;
    });
  }

  function close() {
    if (!isOpen()) return;
    setOpen(false);
    openButton.focus({ preventScroll: true });
  }

  openButton.addEventListener("click", () => {
    setOpen(true);
    closeButton.focus();
  });
  closeButton.addEventListener("click", close);
  backdrop.addEventListener("click", close);
  sidebar.addEventListener("click", (event) => {
    if (event.target.closest("a")) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });

  // Ao passar para desktop com o drawer aberto, o conteúdo ficaria inerte sem botão para liberá-lo.
  window.matchMedia(DESKTOP_QUERY).addEventListener("change", (event) => {
    if (event.matches) setOpen(false);
  });
}

/** Marca no menu, com aria-current, a seção que cruza o meio da tela. */
export function initScrollSpy() {
  const links = document.querySelectorAll(".menu a");

  const observer = new IntersectionObserver(
    (entries) => {
      const current = entries.find((entry) => entry.isIntersecting);
      if (!current) return;
      links.forEach((link) => {
        if (link.hash === `#${current.target.id}`) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    },
    // Reduz a área observada a uma faixa fina no meio da tela, para haver só uma seção ativa.
    { rootMargin: "-49% 0px -50% 0px" },
  );

  document.querySelectorAll("[data-section]").forEach((section) => observer.observe(section));
}
