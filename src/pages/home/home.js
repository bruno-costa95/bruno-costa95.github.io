import { createCarousel } from "/src/components/common/carousel/carousel.js"
import { createProjectCard } from "/src/components/projectCard/projectCard.js"
import { arrangeFromCenter, fetchFeaturedProjects } from "/src/js/services/projects.js"

/** Preenche a seção de projetos. Não faz nada em páginas sem essa seção. */
export default async function loadProjects() {
    const container = document.getElementById("projects-carousel")
    const status = document.getElementById("projects-status")

    if (!container || !status) return

    try {
        const featured = await fetchFeaturedProjects()

        if (featured.length === 0) {
            status.textContent = "Nenhum projeto publicado ainda."
            return
        }

        const arranged = arrangeFromCenter(featured)

        status.hidden = true
        createCarousel(container, arranged.map(createProjectCard), {
            label: "Projetos mais recentes",
            startIndex: arranged.indexOf(featured[0]),
            getItemLabel: (index) => arranged[index].titulo,
        })
    } catch (error) {
        console.error("Erro ao carregar projetos:", error)
        status.hidden = false
        status.textContent = "Não foi possível carregar os projetos no momento."
    }
}
