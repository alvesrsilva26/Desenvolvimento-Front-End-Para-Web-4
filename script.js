// script.improved.js

(() => {
  // --- Helpers ---
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const sanitize = (str = "") => {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  };

  function toggleTheme(mode) {
    document.body.dataset.theme = mode;
  }

  const lsGet = (key, fallback) =>
    JSON.parse(localStorage.getItem(key)) || fallback;
  const lsSet = (key, value) =>
    localStorage.setItem(key, JSON.stringify(value));

  // --- TEMPLATES ---
  function homeTemplate() {
    return `
      <section aria-labelledby="home-title">
        <h2 id="home-title">Bem-vindo à Plataforma ONG</h2>
        <p>Nossa missão é conectar voluntários e projetos sociais no Brasil.</p>
      </section>
    `;
  }

  function projetosTemplate() {
    const projetos = lsGet("projetos", [
      {
        titulo: "Campanha do Agasalho",
        descricao: "Ajude famílias carentes neste inverno.",
      },
      {
        titulo: "Educação para Todos",
        descricao: "Projeto de reforço escolar para crianças.",
      },
    ]);

    const cards = projetos
      .map((p, i) => cardProjeto(p.titulo, p.descricao, i))
      .join("");

    return `
      <section aria-labelledby="projetos-title">
        <h2 id="projetos-title">Projetos Ativos</h2>
        <div class="projetos-grid">${cards}</div>
        <hr />
        <h3>Adicionar Projeto</h3>
        <form id="formProjeto" aria-label="Adicionar projeto">
          <label for="proj-titulo">Título</label>
          <input id="proj-titulo" name="titulo" required>
          <label for="proj-desc">Descrição</label>
          <textarea id="proj-desc" name="descricao" required></textarea>
          <button type="submit">Adicionar</button>
        </form>
        <div id="msgProjeto" role="status" aria-live="polite"></div>
      </section>
    `;
  }

  function cardProjeto(titulo, descricao, idx) {
    return `
      <article class="card" data-idx="${idx}" aria-labelledby="proj-${idx}-title">
        <h3 id="proj-${idx}-title">${sanitize(titulo)}</h3>
        <p>${sanitize(descricao)}</p>
      </article>
    `;
  }

  function voluntariosTemplate() {
    const voluntarios = lsGet("voluntarios", []);

    const lista = voluntarios
      .map((v, i) => `<li>${sanitize(v.nome)} — ${sanitize(v.email)}</li>`)
      .join("");

    return `
      <section aria-labelledby="vol-title">
        <h2 id="vol-title">Cadastro de Voluntário</h2>

        <form id="formVoluntario" aria-label="Cadastro de voluntário">
          <label for="vol-nome">Nome completo</label>
          <input type="text" id="vol-nome" name="nome" required>

          <label for="vol-email">E-mail</label>
          <input type="email" id="vol-email" name="email" required>

          <button type="submit">Cadastrar</button>
        </form>

        <div id="mensagem" role="status" aria-live="polite"></div>

        <h3>Voluntários Cadastrados:</h3>
        <ul id="listaVoluntarios">${lista}</ul>
      </section>
    `;
  }

  function contatoTemplate() {
    return `
      <section aria-labelledby="contato-title">
        <h2 id="contato-title">Fale Conosco</h2>
        <form id="formContato" aria-label="Formulário de contato">
          <label for="cont-nome">Seu nome</label>
          <input type="text" id="cont-nome" name="nome" required>

          <label for="cont-email">Seu e-mail</label>
          <input type="email" id="cont-email" name="email" required>

          <label for="cont-mensagem">Mensagem</label>
          <textarea id="cont-mensagem" name="mensagem" required></textarea>

          <button type="submit">Enviar</button>
        </form>
        <div id="respostaContato" role="status" aria-live="polite"></div>
      </section>
    `;
  }

  function notFoundTemplate() {
    return `
      <section>
        <h2>Página não encontrada</h2>
        <p>A rota solicitada não existe. Use o menu para navegar.</p>
      </section>
    `;
  }

  // --- Roteamento (SPA) ---
  const routes = {
    "#home": homeTemplate,
    "#projetos": projetosTemplate,
    "#voluntarios": voluntariosTemplate,
    "#contato": contatoTemplate,
  };

  function getRoute() {
    return window.location.hash || "#home";
  }

  function render() {
    const app = $("#app");
    const route = getRoute();
    const templateFn = routes[route] || notFoundTemplate;

    app.innerHTML = templateFn();
    setActiveNav(route);
    // after render, focus top of main for accessibility
    const firstHeading = app.querySelector("h2, h1, h3");
    if (firstHeading) (firstHeading.tabIndex = -1), firstHeading.focus();
  }

  function setActiveNav(route) {
    const links = $$("header nav a");
    links.forEach((a) =>
      a.classList.toggle("active", a.getAttribute("href") === route)
    );
  }

  // --- Eventos via delegação ---
  function handleSubmit(event) {
    const form = event.target;
    if (form.matches("#formVoluntario")) {
      event.preventDefault();
      const nome = form.nome.value.trim();
      const email = form.email.value.trim();
      const msgEl = $("#mensagem");

      if (nome === "" || !email.includes("@")) {
        msgEl.textContent = "Preencha todos os campos corretamente.";
        msgEl.style.color = "red";
        return;
      }

      const voluntarios = lsGet("voluntarios", []);
      voluntarios.push({ nome: sanitize(nome), email: sanitize(email) });
      lsSet("voluntarios", voluntarios);

      msgEl.textContent = "Cadastro realizado com sucesso!";
      msgEl.style.color = "green";

      // atualizar lista sem recarregar rota inteira
      const lista = $("#listaVoluntarios");
      if (lista)
        lista.insertAdjacentHTML(
          "beforeend",
          `<li>${sanitize(nome)} — ${sanitize(email)}</li>`
        );
      form.reset();
    } else if (form.matches("#formContato")) {
      event.preventDefault();
      const nome = form.nome.value.trim();
      const email = form.email.value.trim();
      const mensagem = form.mensagem.value.trim();
      const resp = $("#respostaContato");

      if (nome === "" || !email.includes("@") || mensagem === "") {
        resp.textContent = "Por favor, preencha todos os campos corretamente.";
        resp.style.color = "red";
      } else {
        resp.textContent = "Mensagem enviada com sucesso!";
        resp.style.color = "green";
        form.reset();
      }
    } else if (form.matches("#formProjeto")) {
      event.preventDefault();
      const titulo = form.titulo.value.trim();
      const descricao = form.descricao.value.trim();
      const msg = $("#msgProjeto");

      if (!titulo || !descricao) {
        msg.textContent = "Preencha todos os campos do projeto.";
        msg.style.color = "red";
        return;
      }

      const projetos = lsGet("projetos", []);
      projetos.push({
        titulo: sanitize(titulo),
        descricao: sanitize(descricao),
      });
      lsSet("projetos", projetos);

      msg.textContent = "Projeto adicionado com sucesso!";
      msg.style.color = "green";
      // re-render para mostrar o novo projeto (pode ser otimizado)
      render();
    }
  }

  function initEvents() {
    const app = $("#app");
    // delegação de submit
    app.addEventListener("submit", handleSubmit);

    // atalhos de teclado simples (opcional)
    document.addEventListener("keydown", (e) => {
      if (e.key === "1") window.location.hash = "#home";
      if (e.key === "2") window.location.hash = "#projetos";
      if (e.key === "3") window.location.hash = "#voluntarios";
      if (e.key === "4") window.location.hash = "#contato";
    });
  }

  // --- Inicialização ---
  window.addEventListener("hashchange", render);
  window.addEventListener("load", () => {
    render();
    initEvents();
  });
})();
