import headerHTML from "./header.html?raw"
import { DESKTOP_QUERY } from "/src/js/utils/breakpoints.js"

/** Injeta o menu: gaveta no mobile, barra lateral fixa no desktop (ver header.css). */
export function loadHeader() {
    const headerContainer = document.getElementById("header")

    if (!headerContainer) return

    headerContainer.innerHTML = headerHTML

    initDrawer(headerContainer)
    highlightCurrentSection(headerContainer)
}

function initDrawer(header) {
    const toggleBtn = header.querySelector(".toggle-btn")
    const toggleImg = header.querySelector(".toggle-img")
    const nav = header.querySelector(".nav")
    const backdrop = header.querySelector(".nav-backdrop")

    function setOpen(isOpen) {
        nav.classList.toggle("active", isOpen)
        toggleImg.classList.toggle("active", isOpen)
        backdrop.classList.toggle("active", isOpen)
        toggleBtn.setAttribute("aria-expanded", String(isOpen))
        toggleBtn.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu")
        // Impede que a página role por trás da gaveta aberta.
        document.documentElement.classList.toggle("no-scroll", isOpen)
    }

    toggleBtn.addEventListener("click", () => setOpen(!nav.classList.contains("active")))
    backdrop.addEventListener("click", () => setOpen(false))
    nav.addEventListener("click", (event) => {
        if (event.target.closest("a")) setOpen(false)
    })
    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || !nav.classList.contains("active")) return
        setOpen(false)
        toggleBtn.focus()
    })
    // Ao passar para desktop com a gaveta aberta, a rolagem ficaria travada.
    window.matchMedia(DESKTOP_QUERY).addEventListener("change", () => setOpen(false))
}

/** Marca no menu a seção que cruza o meio da tela. */
function highlightCurrentSection(header) {
    const linkBySection = new Map()

    for (const link of header.querySelectorAll(".nav-item")) {
        const section = document.getElementById(link.hash.slice(1))
        if (section) linkBySection.set(section, link)
    }

    const observer = new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries) {
            const link = linkBySection.get(target)
            if (isIntersecting) link.setAttribute("aria-current", "true")
            else link.removeAttribute("aria-current")
        }
    }, { rootMargin: "-50% 0px -50% 0px" })

    linkBySection.forEach((_, section) => observer.observe(section))
}
