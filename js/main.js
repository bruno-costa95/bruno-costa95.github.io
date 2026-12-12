/** Ponto de entrada: liga cada módulo à página. */
import { createCarousel } from "./carousel.js";
import { initDrawer, initScrollSpy } from "./navigation.js";
import { fetchRecentProjects } from "./projects-service.js";

const MAX_PROJECTS = 5;

async function initProjects() {
  const status = document.querySelector("[data-projects-status]");
  try {
    const projects = await fetchRecentProjects(MAX_PROJECTS);
    if (projects.length === 0) {
      status.textContent = "Nenhum projeto publicado por enquanto.";
      return;
    }
    createCarousel(document.querySelector("[data-carousel]"), projects);
    status.hidden = true;
  } catch (error) {
    // O visitante vê uma mensagem genérica; o detalhe técnico fica só no console.
    console.error(error);
    status.textContent = "Não foi possível carregar os projetos. Tente novamente mais tarde.";
  }
}

initDrawer();
initScrollSpy();
initProjects();
