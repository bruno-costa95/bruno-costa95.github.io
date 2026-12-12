import loadProjects from "/src/pages/home/home.js"
import { initCookies } from "/src/components/common/cookies/cookies.js"
import { loadFooter } from "/src/components/common/footer/footer.js"
import { loadHeader } from "/src/components/common/header/header.js"

// Scripts type="module" só executam após o HTML ser lido, então não é preciso
// esperar DOMContentLoaded. Cada função ignora as páginas sem o seu elemento.
loadHeader()
loadFooter()
initCookies()
loadProjects()
