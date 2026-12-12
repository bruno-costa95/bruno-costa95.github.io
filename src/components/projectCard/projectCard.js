const STATUS_LABELS = {
    EM_DESENVOLVIMENTO: "Em desenvolvimento",
    CONCLUIDO: "Concluído",
    PAUSADO: "Pausado",
}

/**
 * Cria o card de um projeto.
 *
 * Os textos entram por textContent, nunca por innerHTML: os dados vêm do banco e
 * um registro adulterado poderia executar script na página (XSS, CWE-79).
 */
export function createProjectCard(project) {
    const card = createElement("article", "project-card")
    const body = createElement("div", "project-card-body")

    const meta = createElement("p", "project-card-meta")
    meta.append(createElement("span", "project-card-status", formatStatus(project.status)))
    if (project.versao) meta.append(createElement("span", "", `v${project.versao}`))

    body.append(
        meta,
        createElement("h3", "project-card-title", project.titulo),
        createElement("p", "project-card-description", project.descricao),
        createTechList(project.tecnologias),
        createLinks(project),
    )
    card.append(createImage(project), body)

    return card
}

function createImage({ imagem_url }) {
    const frame = createElement("div", "project-card-frame")
    const url = toSafeUrl(imagem_url)

    if (url) {
        const img = createElement("img", "project-card-img")
        // Ilustrativa: o título logo abaixo já identifica o projeto para leitores de tela.
        img.alt = ""
        img.width = 800
        img.height = 500
        img.loading = "lazy"
        img.draggable = false
        // Se a imagem falhar, fica o fundo da moldura no lugar do ícone quebrado.
        img.addEventListener("error", () => img.remove(), { once: true })
        img.src = url
        frame.append(img)
    }

    return frame
}

function createTechList(techs) {
    const list = createElement("ul", "project-card-techs")
    const items = Array.isArray(techs) ? techs : []
    list.append(...items.map((tech) => createElement("li", "", tech)))
    return list
}

function createLinks({ titulo, repo_url, demo_url }) {
    const links = createElement("div", "project-card-links")

    for (const [label, address] of [["Código", repo_url], ["Ver projeto", demo_url]]) {
        const url = toSafeUrl(address)
        if (!url) continue

        const link = createElement("a", "project-card-link", label)
        link.href = url
        link.target = "_blank"
        link.rel = "noopener noreferrer"
        link.setAttribute("aria-label", `${label}: ${titulo} (abre em nova aba)`)
        links.append(link)
    }

    return links
}

/** Aceita apenas http(s), o que bloqueia URLs como "javascript:" vindas do banco. */
function toSafeUrl(value) {
    if (!value) return null

    try {
        const url = new URL(value, window.location.origin)
        return ["http:", "https:"].includes(url.protocol) ? url.href : null
    } catch {
        return null
    }
}

function formatStatus(status = "") {
    // Registros antigos foram gravados como "EM__DESENVOLVIMENTO" (dois sublinhados).
    const key = String(status).replace(/_+/g, "_")
    return STATUS_LABELS[key] ?? key
}

function createElement(tag, className, text) {
    const element = document.createElement(tag)
    if (className) element.className = className
    if (text != null) element.textContent = text
    return element
}
