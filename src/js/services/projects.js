/**
 * Acesso aos dados de projetos.
 *
 * Enquanto não há API publicada, a origem é o JSON temporário em public/data.
 * Para usar o banco, defina VITE_PROJECTS_URL (ex.: http://localhost:3000/api/projects);
 * o formato é o mesmo do modelo em src/models/Project.js.
 *
 * Segurança: toda variável VITE_* vai para o bundle público. Nunca coloque segredos nela.
 */
const PROJECTS_URL = import.meta.env?.VITE_PROJECTS_URL || "/data/projects.json"

export const MAX_FEATURED = 5

const REQUEST_TIMEOUT_MS = 10_000

/**
 * Devolve os projetos públicos mais recentes, do mais novo para o mais antigo.
 * A ordenação e o corte são refeitos aqui para não depender da ordem da origem.
 */
export function selectFeatured(projects, limit = MAX_FEATURED) {
    return projects
        .filter((project) => project?.titulo && !project.privado)
        .sort((a, b) => toTime(b.criado_em) - toTime(a.criado_em))
        .slice(0, limit)
}

/**
 * Posiciona o mais recente no centro e alterna os seguintes: direita, esquerda, direita...
 * Com cinco itens, sendo 1 o mais recente, o resultado é 5 3 1 2 4.
 */
export function arrangeFromCenter(sortedProjects) {
    const arranged = []

    sortedProjects.forEach((project, index) => {
        if (index % 2 === 1) arranged.push(project)
        else arranged.unshift(project)
    })

    return arranged
}

/** @returns {Promise<object[]>} projetos principais, do mais novo para o mais antigo */
export async function fetchFeaturedProjects() {
    const response = await fetch(PROJECTS_URL, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })

    if (!response.ok) throw new Error(`Falha ao buscar projetos: HTTP ${response.status}`)

    const projects = await response.json()
    if (!Array.isArray(projects)) throw new TypeError("A origem de projetos não devolveu uma lista")

    return selectFeatured(projects)
}

/** Datas ausentes ou inválidas vão para o fim, em vez de quebrar a ordenação com NaN. */
function toTime(date) {
    return Date.parse(date) || 0
}
