import cookiesHTML from "./cookies.html?raw"

const STORAGE_KEY = "cookie-consent"

/** Exibe o aviso de cookies até que a pessoa aceite ou recuse. */
export function initCookies() {
    const banner = document.getElementById("cookies")

    if (!banner || localStorage.getItem(STORAGE_KEY) !== null) return

    banner.innerHTML = cookiesHTML
    banner.classList.remove("cookies-hidden")

    const saveChoice = (choice) => {
        localStorage.setItem(STORAGE_KEY, choice)
        banner.classList.add("cookies-hidden")
    }

    document.getElementById("accept-cookies").addEventListener("click", () => saveChoice("accepted"))
    document.getElementById("reject-cookies").addEventListener("click", () => saveChoice("rejected"))
}
