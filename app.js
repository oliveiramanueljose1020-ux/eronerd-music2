(() => {
  "use strict";
  const grid = document.getElementById("musicGrid");
  const emptyState = document.getElementById("emptyState");
  const noResults = document.getElementById("noResults");
  const count = document.getElementById("releaseCount");
  const searchToggle = document.getElementById("searchToggle");
  const searchPanel = document.getElementById("searchPanel");
  const searchInput = document.getElementById("searchInput");
  const clearSearch = document.getElementById("clearSearch");
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  let tracks = [];

  const safeText = value => String(value ?? "");
  const isHttpUrl = value => {
    try { const url = new URL(value); return url.protocol === "https:" || url.protocol === "http:"; }
    catch { return false; }
  };
  const downloadIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/></svg>';

  function makeCard(track) {
    const article = document.createElement("article");
    article.className = "music-card";
    const cover = document.createElement("div");
    cover.className = "cover-wrap";
    if (track.cover && isHttpUrl(track.cover)) {
      const img = document.createElement("img");
      img.src = track.cover;
      img.alt = "Capa de " + safeText(track.title);
      img.loading = "lazy";
      img.onerror = () => { cover.innerHTML = '<div class="cover-placeholder" aria-label="Capa indisponível">♫</div>'; };
      cover.appendChild(img);
    } else if (track.cover) {
      const img = document.createElement("img");
      img.src = track.cover;
      img.alt = "Capa de " + safeText(track.title);
      img.loading = "lazy";
      img.onerror = () => { cover.innerHTML = '<div class="cover-placeholder" aria-label="Capa indisponível">♫</div>'; };
      cover.appendChild(img);
    } else {
      const placeholder = document.createElement("div");
      placeholder.className = "cover-placeholder";
      placeholder.textContent = track.coverPending ? "Capa pendente" : "♫";
      cover.appendChild(placeholder);
    }
    const content = document.createElement("div");
    content.className = "card-content";
    const title = document.createElement("h3");
    title.className = "card-title";
    title.textContent = safeText(track.title);
    const artist = document.createElement("p");
    artist.className = "card-artist";
    artist.textContent = safeText(track.artist || "EroNerd Music");
    content.append(title, artist);
    if (track.releaseDate) {
      const meta = document.createElement("p");
      meta.className = "card-meta";
      meta.textContent = safeText(track.releaseDate);
      content.appendChild(meta);
    }
    const link = document.createElement("a");
    link.className = "download-button";
    link.href = track.downloadUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.innerHTML = downloadIcon + "<span>Descarregar</span>";
    link.setAttribute("aria-label", "Abrir página de download de " + safeText(track.title) + " na Dfiley");
    content.appendChild(link);
    article.append(cover, content);
    return article;
  }

  function render(query = "") {
    const q = query.trim().toLocaleLowerCase("pt");
    const filtered = tracks.filter(t =>
      [t.title, t.artist, t.description].some(v => safeText(v).toLocaleLowerCase("pt").includes(q))
    );
    grid.replaceChildren(...filtered.map(makeCard));
    count.textContent = tracks.length + (tracks.length === 1 ? " música" : " músicas");
    emptyState.hidden = tracks.length !== 0 || q.length !== 0;
    noResults.hidden = tracks.length === 0 || filtered.length !== 0;
    grid.hidden = filtered.length === 0;
  }

  async function loadCatalog() {
    try {
      const response = await fetch("data/musicas.json", { cache: "no-store" });
      if (!response.ok) throw new Error("Não foi possível carregar o catálogo.");
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Formato de catálogo inválido.");
      tracks = data.filter(t =>
        t && typeof t.title === "string" && t.title.trim() &&
        typeof t.downloadUrl === "string" && isHttpUrl(t.downloadUrl)
      ).sort((a, b) => safeText(b.releaseDate).localeCompare(safeText(a.releaseDate)));
    } catch (error) {
      console.error(error);
      tracks = [];
      emptyState.querySelector("h3").textContent = "Não foi possível carregar o catálogo";
      emptyState.querySelector("p").textContent = "Verifica a ligação e tenta novamente mais tarde.";
    }
    render(searchInput.value);
  }

  searchToggle.addEventListener("click", () => {
    const willOpen = searchPanel.hidden;
    searchPanel.hidden = !willOpen;
    searchToggle.setAttribute("aria-expanded", String(willOpen));
    if (willOpen) searchInput.focus();
    else { searchInput.value = ""; render(""); }
  });
  searchInput.addEventListener("input", () => render(searchInput.value));
  clearSearch.addEventListener("click", () => { searchInput.value = ""; render(""); searchInput.focus(); });
  menuToggle.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(open));
    mainNav.classList.toggle("nav-open", open);
  });
  mainNav.addEventListener("click", event => {
    if (event.target.closest("a")) {
      mainNav.classList.remove("nav-open");
      menuToggle.setAttribute("aria-expanded", "false");
      document.querySelectorAll(".nav-link").forEach(a => a.classList.toggle("active", a === event.target.closest("a")));
    }
  });
  document.getElementById("year").textContent = new Date().getFullYear();
  loadCatalog();
})();