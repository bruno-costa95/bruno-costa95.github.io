/**
 * Carrossel com o item central em destaque.
 *
 * O deslocamento usa a rolagem nativa com scroll-snap, então toque, trackpad e inércia
 * ficam por conta do navegador. O script só mede a distância de cada item até o centro
 * e a publica em --offset; carousel.css converte esse valor em tamanho.
 *
 * @param {HTMLElement} container elemento que recebe o carrossel
 * @param {HTMLElement[]} items conteúdo de cada slide, na ordem de exibição
 * @param {{ label: string, startIndex?: number, getItemLabel: (index: number) => string }} options
 */
export function createCarousel(container, items, { label, startIndex = 0, getItemLabel }) {
    const track = document.createElement("ul")
    track.className = "carousel-track"
    track.tabIndex = 0
    track.setAttribute("aria-label", label)

    const slides = items.map((item) => {
        const slide = document.createElement("li")
        slide.className = "carousel-slide"
        const scaler = document.createElement("div")
        scaler.className = "carousel-scaler"
        scaler.append(item)
        slide.append(scaler)
        return slide
    })
    track.append(...slides)

    const prevBtn = createButton("carousel-arrow carousel-arrow-prev", "Projeto anterior")
    const nextBtn = createButton("carousel-arrow", "Próximo projeto")
    const dots = slides.map((_, index) => createButton("carousel-dot", `Destacar ${getItemLabel(index)}`))

    const controls = document.createElement("div")
    controls.className = "carousel-controls"
    controls.append(prevBtn, ...dots, nextBtn)

    container.classList.add("carousel")
    container.replaceChildren(track, controls)

    let activeIndex = startIndex
    // Destino de uma rolagem em curso: cliques rápidos avançam a partir dele, não do meio do caminho.
    let targetIndex = null
    let frameRequested = false

    function goTo(index, behavior) {
        const next = Math.min(Math.max(index, 0), slides.length - 1)
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

        targetIndex = next
        track.scrollTo({
            left: getCenteredScroll(next),
            behavior: behavior ?? (reducedMotion ? "instant" : "smooth"),
        })
    }

    function getCenteredScroll(index) {
        const slide = slides[index]
        return slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2
    }

    function update() {
        frameRequested = false

        // Distância entre slides vizinhos; com um único slide, qualquer valor positivo serve.
        const step = slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : 1
        if (step <= 0) return

        const position = (track.scrollLeft - getCenteredScroll(0)) / step
        activeIndex = Math.min(Math.max(Math.round(position), 0), slides.length - 1)
        if (activeIndex === targetIndex) targetIndex = null

        slides.forEach((slide, index) => {
            const offset = Math.min(Math.max(index - position, -2), 2)
            slide.style.setProperty("--offset", offset.toFixed(3))
            slide.style.setProperty("--distance", Math.abs(offset).toFixed(3))
            slide.style.zIndex = String(slides.length - Math.abs(index - activeIndex))
            slide.classList.toggle("is-active", index === activeIndex)
        })
        dots.forEach((dot, index) => {
            if (index === activeIndex) dot.setAttribute("aria-current", "true")
            else dot.removeAttribute("aria-current")
        })
        prevBtn.disabled = activeIndex === 0
        nextBtn.disabled = activeIndex === slides.length - 1
    }

    const move = (delta) => goTo((targetIndex ?? activeIndex) + delta)

    track.addEventListener("scroll", () => {
        if (frameRequested) return
        frameRequested = true
        requestAnimationFrame(update)
    }, { passive: true })

    // Um gesto do usuário cancela o destino pendente.
    for (const type of ["pointerdown", "wheel"]) {
        track.addEventListener(type, () => { targetIndex = null }, { passive: true })
    }

    slides.forEach((slide, index) => {
        slide.addEventListener("click", () => {
            if (index !== activeIndex) goTo(index)
        })
        // Navegação por Tab: o card que contém o link focado vem para o centro.
        slide.addEventListener("focusin", () => goTo(index))
    })

    track.addEventListener("keydown", (event) => {
        const actions = {
            ArrowLeft: () => move(-1),
            ArrowRight: () => move(1),
            Home: () => goTo(0),
            End: () => goTo(slides.length - 1),
        }
        if (!actions[event.key]) return
        event.preventDefault()
        actions[event.key]()
    })

    prevBtn.addEventListener("click", () => move(-1))
    nextBtn.addEventListener("click", () => move(1))
    dots.forEach((dot, index) => dot.addEventListener("click", () => goTo(index)))

    // Os slides mudam de largura com a tela, então o item ativo precisa ser recentralizado.
    // O observer também dispara ao ser registrado, o que define a posição inicial.
    new ResizeObserver(() => {
        goTo(targetIndex ?? activeIndex, "instant")
        update()
    }).observe(track)
}

function createButton(className, label) {
    const button = document.createElement("button")
    button.type = "button"
    button.className = className
    button.setAttribute("aria-label", label)
    return button
}
