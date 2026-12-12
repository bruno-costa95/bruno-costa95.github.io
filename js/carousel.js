/**
 * Carrossel de projetos com o card central ampliado.
 *
 * A posição é um número contínuo: 2 significa "card 2 no centro" e 2.5, "a meio caminho do 3".
 * Arraste e animação só mudam esse número; render() deriva dele tamanho, deslocamento e brilho de
 * cada card. Por isso o card cresce acompanhando o dedo, e não apenas ao final do gesto.
 */

const ANIMATION_MS = 380;
/** Distância mínima, em px, para um toque ser tratado como arraste e não como clique. */
const DRAG_THRESHOLD_PX = 6;
/** Velocidade, em px/ms, a partir da qual um gesto curto e rápido já avança um card. */
const FLICK_VELOCITY = 0.4;
const FALLBACK_IMAGE = "./img/prototipo.jfif";

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/**
 * Distribui itens ordenados por destaque a partir do centro, alternando direita e esquerda:
 * [1, 2, 3, 4, 5] vira [5, 3, 1, 2, 4].
 * @template T
 * @param {T[]} items
 * @returns {T[]}
 */
export function arrangeByHighlight(items) {
  const arranged = [];
  items.forEach((item, index) => {
    if (index % 2 === 1) arranged.push(item);
    else arranged.unshift(item);
  });
  return arranged;
}

/**
 * Cria um elemento. O texto sempre entra por textContent, nunca por innerHTML, para que
 * dados vindos do JSON ou do banco não sejam interpretados como HTML (XSS).
 */
function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function createLink(label, url, projectTitle) {
  const link = createElement("a", "card__link", label);
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.setAttribute("aria-label", `${label}: ${projectTitle} (abre em nova aba)`);
  return link;
}

/** @param {import("./projects-service.js").Project} project */
function createCard(project) {
  const card = createElement("li", "card");

  const image = createElement("img", "card__image");
  image.alt = ""; // Decorativa: o título logo abaixo já identifica o projeto.
  image.width = 640;
  image.height = 400;
  image.draggable = false; // O arraste nativo da imagem interromperia o gesto do carrossel.
  image.referrerPolicy = "no-referrer";
  // once: se a imagem reserva também falhar, não entra em laço infinito.
  image.addEventListener("error", () => (image.src = FALLBACK_IMAGE), { once: true });
  image.src = project.image ?? FALLBACK_IMAGE;

  const body = createElement("div", "card__body");
  body.append(
    createElement("h3", "card__title", project.title),
    createElement("p", "card__description", project.description),
  );

  if (project.tags.length > 0) {
    const tags = createElement("ul", "card__tags");
    tags.append(...project.tags.map((tag) => createElement("li", "", tag)));
    body.append(tags);
  }

  const links = createElement("div", "card__links");
  if (project.repoUrl) links.append(createLink("Código", project.repoUrl, project.title));
  if (project.demoUrl) links.append(createLink("Demonstração", project.demoUrl, project.title));
  if (links.childElementCount > 0) body.append(links);

  card.append(image, body);
  return card;
}

/**
 * Monta o carrossel dentro de `root`.
 * @param {HTMLElement} root Elemento [data-carousel] de index.html.
 * @param {import("./projects-service.js").Project[]} projects Em ordem de destaque; não pode ser vazio.
 */
export function createCarousel(root, projects) {
  const stage = root.querySelector("[data-carousel-stage]");
  const dotsContainer = root.querySelector("[data-carousel-dots]");
  const liveRegion = root.querySelector("[data-carousel-live]");
  const controls = root.querySelector(".carousel__controls");
  const previousButton = root.querySelector("[data-carousel-prev]");
  const nextButton = root.querySelector("[data-carousel-next]");

  const slides = arrangeByHighlight(projects);
  const count = slides.length;
  // Com menos de 3 cards não há como preencher os dois lados, então o carrossel não dá a volta.
  const loops = count >= 3;

  const cards = slides.map(createCard);
  const dots = slides.map((project, index) => {
    const dot = createElement("button", "carousel__dot");
    dot.type = "button";
    dot.setAttribute("aria-label", `Mostrar ${project.title}`);
    dot.addEventListener("click", () => moveBy(offsetOf(index, activeIndex())));
    return dot;
  });
  stage.replaceChildren(...cards);
  dotsContainer.replaceChildren(...dots);
  controls.hidden = count < 2;

  let position = slides.indexOf(projects[0]); // O projeto de maior destaque começa no centro.
  let target = position; // Posição inteira em que a animação atual termina.
  let frame = 0;
  let drag = null;
  let suppressClick = false;

  const wrap = (index) => ((index % count) + count) % count;
  const activeIndex = () => wrap(target);

  /** Distância com sinal entre um card e a posição dada, pelo caminho mais curto. */
  function offsetOf(index, from) {
    const distance = index - from;
    return loops ? distance - Math.round(distance / count) * count : distance;
  }

  /** Publica a geometria em variáveis CSS; o visual e os breakpoints ficam em style.css. */
  function render() {
    cards.forEach((card, index) => {
      const offset = offsetOf(index, position);
      const distance = Math.abs(offset);
      card.style.setProperty("--side", String(Math.sign(offset)));
      card.style.setProperty("--near", String(Math.min(distance, 1)));
      card.style.setProperty("--far", String(Math.max(distance - 1, 0)));
      // Ao dar a volta, o card salta de um extremo ao outro; aqui ele some antes do salto.
      card.style.opacity = loops ? String(clamp((count / 2 - distance) / 0.5, 0, 1)) : "1";
      card.style.zIndex = String(10 - Math.round(distance * 2));
    });
  }

  /** Atualiza o que depende do card selecionado: foco, indicadores e botões. */
  function updateSelection() {
    const active = activeIndex();
    const focusWasInCard = cards.some((card) => card.contains(document.activeElement));

    cards.forEach((card, index) => {
      const isActive = index === active;
      card.classList.toggle("is-active", isActive);
      card.setAttribute("aria-hidden", String(!isActive));
      card.querySelectorAll("a").forEach((link) => {
        link.tabIndex = isActive ? 0 : -1;
      });
      if (isActive) dots[index].setAttribute("aria-current", "true");
      else dots[index].removeAttribute("aria-current");
    });

    // Não deixa o foco do teclado preso em um card que acabou de ficar oculto.
    if (focusWasInCard && !cards[active].contains(document.activeElement)) {
      const fallback = controls.hidden ? null : dots[active];
      (cards[active].querySelector("a") ?? fallback)?.focus({ preventScroll: true });
    }

    previousButton.disabled = !loops && active === 0;
    nextButton.disabled = !loops && active === count - 1;
  }

  /** Leva o carrossel até uma posição inteira. @param {number} destination */
  function animateTo(destination) {
    const previous = activeIndex();
    target = loops ? destination : clamp(destination, 0, count - 1);
    if (activeIndex() !== previous) {
      updateSelection();
      liveRegion.textContent = `${slides[activeIndex()].title}, ${activeIndex() + 1} de ${count}`;
    }

    cancelAnimationFrame(frame);
    const start = position;
    const startTime = performance.now();
    const skipAnimation = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function step(now) {
      // O timestamp do quadro pode ser ligeiramente anterior a startTime, daí o limite inferior.
      const progress = skipAnimation ? 1 : clamp((now - startTime) / ANIMATION_MS, 0, 1);
      position = start + (target - start) * (1 - (1 - progress) ** 3);
      render();
      if (progress < 1) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  }

  /** @param {number} delta Quantidade de cards a avançar (negativo volta). */
  function moveBy(delta) {
    animateTo(target + delta);
  }

  previousButton.addEventListener("click", () => moveBy(-1));
  nextButton.addEventListener("click", () => moveBy(1));
  root.addEventListener("keydown", (event) => {
    // Com modificadores, são atalhos do navegador (Alt+← volta a página).
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === "ArrowLeft") moveBy(-1);
    else if (event.key === "ArrowRight") moveBy(1);
    else return;
    event.preventDefault();
  });

  // --- Arraste com dedo, caneta ou mouse ---

  /** Distância em px entre dois cards vizinhos, para o card central seguir o dedo na proporção 1:1. */
  function stepInPixels() {
    const ratio = Number.parseFloat(getComputedStyle(stage).getPropertyValue("--near-step")) || 1;
    return cards[0].offsetWidth * ratio;
  }

  stage.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || count < 2) return;
    drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startPosition: position,
      step: stepInPixels(),
      lastX: event.clientX,
      lastTime: event.timeStamp,
      velocity: 0,
      moved: false,
    };
  });

  stage.addEventListener("pointermove", (event) => {
    if (drag?.pointerId !== event.pointerId) return;
    // Botão solto fora do palco antes de haver captura: o pointerup não chegou até aqui.
    if (event.buttons === 0) {
      endDrag(event);
      return;
    }
    const deltaX = event.clientX - drag.startX;

    if (!drag.moved) {
      if (Math.abs(deltaX) < DRAG_THRESHOLD_PX) return;
      drag.moved = true;
      // A captura só começa no arraste: antes disso, ela desviaria cliques simples nos links.
      stage.setPointerCapture(event.pointerId);
      stage.classList.add("is-dragging");
      cancelAnimationFrame(frame);
      drag.startPosition = position;
    }

    const elapsed = event.timeStamp - drag.lastTime;
    if (elapsed > 0) drag.velocity = (event.clientX - drag.lastX) / elapsed;
    drag.lastX = event.clientX;
    drag.lastTime = event.timeStamp;

    const next = drag.startPosition - deltaX / drag.step;
    position = loops ? next : clamp(next, -0.25, count - 0.75);
    render();
  });

  function endDrag(event) {
    if (drag?.pointerId !== event.pointerId) return;
    const { moved, velocity, startPosition, lastTime } = drag;
    drag = null;
    if (!moved) return;

    stage.classList.remove("is-dragging");
    // O navegador dispara um click ao soltar; ele não deve abrir link nem trocar de card.
    suppressClick = true;
    setTimeout(() => (suppressClick = false), 0);

    let destination = Math.round(position);
    // Se o dedo parou antes de soltar, a última velocidade medida não vale mais.
    const isFlick = Math.abs(velocity) > FLICK_VELOCITY && event.timeStamp - lastTime < 80;
    if (isFlick && destination === Math.round(startPosition)) destination -= Math.sign(velocity);
    animateTo(destination);
  }
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);
  stage.addEventListener("dragstart", (event) => event.preventDefault());

  // Na fase de captura, para agir antes dos links dentro dos cards.
  stage.addEventListener(
    "click",
    (event) => {
      if (suppressClick) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      const index = cards.indexOf(event.target.closest(".card"));
      if (index === -1 || index === activeIndex()) return;
      // Clicar em um card lateral o traz para o centro, sem abrir o link que estiver sob o cursor.
      event.preventDefault();
      moveBy(offsetOf(index, activeIndex()));
    },
    true,
  );

  updateSelection();
  render();
  root.hidden = false;
}
