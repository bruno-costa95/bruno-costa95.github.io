/**
 * Acesso aos dados dos projetos.
 *
 * É o único módulo que sabe de onde os dados vêm. Para trocar o JSON por um banco,
 * basta mudar PROJECTS_URL (e a diretiva connect-src da CSP em index.html), desde que
 * a API devolva o mesmo formato: { "projects": [...] }.
 *
 * Segurança: o GitHub Pages só serve arquivos estáticos, então tudo que está aqui é público.
 * Nunca coloque credenciais de banco neste código; acesse-o por uma API somente leitura.
 */

const PROJECTS_URL = "./data/projects.json";
const REQUEST_TIMEOUT_MS = 8000;
const MAX_TAGS = 4;

/**
 * Aceita apenas URLs https ou da própria origem.
 * Bloqueia esquemas como "javascript:", que executariam código ao clicar no link.
 * @param {unknown} value
 * @returns {string|null} URL absoluta ou null se for inválida.
 */
function toSafeUrl(value) {
  if (typeof value !== "string" || value.trim() === "") return null;
  try {
    const url = new URL(value, document.baseURI);
    const isAllowed = url.protocol === "https:" || url.origin === window.location.origin;
    return isAllowed ? url.href : null;
  } catch {
    return null;
  }
}

/**
 * @param {unknown} value
 * @param {number} maxLength Evita que um texto muito longo quebre o layout do card.
 * @returns {string}
 */
function toText(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

/**
 * @typedef {object} Project
 * @property {string} title
 * @property {string} description
 * @property {string|null} image
 * @property {string[]} tags
 * @property {number} publishedAt Timestamp em milissegundos.
 * @property {string|null} repoUrl
 * @property {string|null} demoUrl
 */

/**
 * Valida e normaliza um registro externo.
 * @param {any} raw
 * @returns {Project|null} null quando faltam título ou data válida, que são obrigatórios.
 */
function normalizeProject(raw) {
  const title = toText(raw?.title, 80);
  const publishedAt = Date.parse(raw?.publishedAt);
  if (!title || Number.isNaN(publishedAt)) return null;

  return {
    title,
    description: toText(raw.description, 200),
    image: toSafeUrl(raw.image),
    tags: (Array.isArray(raw.tags) ? raw.tags : [])
      .map((tag) => toText(tag, 24))
      .filter(Boolean)
      .slice(0, MAX_TAGS),
    publishedAt,
    repoUrl: toSafeUrl(raw.repoUrl),
    demoUrl: toSafeUrl(raw.demoUrl),
  };
}

/**
 * Busca os projetos mais recentes.
 * @param {number} limit
 * @returns {Promise<Project[]>} Do mais recente para o mais antigo. Registros inválidos são ignorados.
 * @throws Se a requisição falhar ou a resposta não tiver o formato esperado.
 */
export async function fetchRecentProjects(limit) {
  const response = await fetch(PROJECTS_URL, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  if (!response.ok) throw new Error(`Falha ao buscar projetos: HTTP ${response.status}`);

  const payload = await response.json();
  if (!Array.isArray(payload?.projects)) throw new Error("Resposta de projetos em formato inesperado");

  return payload.projects
    .map(normalizeProject)
    .filter((project) => project !== null)
    .sort((a, b) => b.publishedAt - a.publishedAt)
    .slice(0, limit);
}
