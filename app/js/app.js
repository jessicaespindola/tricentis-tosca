import {
  PRODUCTS,
  addToCart,
  cartCount,
  cartTotal,
  formatMoney,
  getCart,
  getLastOrder,
  getSession,
  login,
  logout,
  placeOrder,
} from "./store.js";

const app = document.querySelector("#app");

function route() {
  const hash = location.hash.replace(/^#/, "") || "/login";
  const session = getSession();

  if (hash.startsWith("/lab")) {
    renderLab();
    return;
  }

  if (!session && hash !== "/login") {
    location.hash = "#/login";
    return;
  }

  if (session && hash === "/login") {
    location.hash = "#/catalogo";
    return;
  }

  if (hash === "/login") renderLogin();
  else if (hash === "/catalogo") renderCatalog();
  else if (hash === "/carrinho") renderCart();
  else if (hash === "/checkout") renderCheckout();
  else if (hash === "/confirmacao") renderConfirmation();
  else location.hash = session ? "#/catalogo" : "#/login";
}

function layout(content) {
  const session = getSession();
  app.innerHTML = `
    <div class="shell">
      <header class="topbar" data-testid="header-nav">
        <div class="brand">
          <strong>Loja Aurora</strong>
          <span>Papelaria para o dia a dia</span>
        </div>
        <nav class="nav" aria-label="Principal">
          <button type="button" data-testid="nav-catalogo" data-go="/catalogo">Catálogo</button>
          <button type="button" data-testid="nav-carrinho" data-go="/carrinho">
            Carrinho <span class="badge" data-testid="cart-count">${cartCount()}</span>
          </button>
          <span data-testid="nav-usuario">${session?.name ?? ""}</span>
          <button type="button" data-testid="nav-sair">Sair</button>
        </nav>
      </header>
      <main class="page">${content}</main>
      <footer class="footer">Aplicação de estudo para automação no estilo Tricentis Tosca.</footer>
    </div>
  `;

  app.querySelectorAll("[data-go]").forEach((button) => {
    button.addEventListener("click", () => {
      location.hash = `#${button.getAttribute("data-go")}`;
    });
  });
  app.querySelector("[data-testid='nav-sair']")?.addEventListener("click", () => {
    logout();
    location.hash = "#/login";
  });
}

function renderLogin() {
  app.innerHTML = `
    <div class="login-wrap" data-testid="page-login">
      <section class="card login-card">
        <h1 data-testid="login-title">Entrar na Loja Aurora</h1>
        <p class="lede">Use uma conta de demonstração para percorrer o fluxo de compra.</p>
        <div id="login-alert"></div>
        <form data-testid="login-form">
          <label>
            E-mail
            <input data-testid="login-email" name="email" type="email" autocomplete="username" />
          </label>
          <label>
            Senha
            <input data-testid="login-password" name="password" type="password" autocomplete="current-password" />
          </label>
          <button class="primary" type="submit" data-testid="login-submit">Entrar</button>
        </form>
        <p class="muted">Contas: ana@loja.local ou bruno@loja.local · senha Senha123</p>
        <p><a href="#/lab">Abrir o laboratório de aprendizado</a></p>
      </section>
    </div>
  `;

  app.querySelector("[data-testid='login-form']").addEventListener("submit", (event) => {
    event.preventDefault();
    const email = app.querySelector("[data-testid='login-email']").value;
    const password = app.querySelector("[data-testid='login-password']").value;
    const result = login(email, password);
    const alert = app.querySelector("#login-alert");
    if (!result.ok) {
      alert.innerHTML = `<div class="alert error" data-testid="login-error">${result.message}</div>`;
      return;
    }
    location.hash = "#/catalogo";
  });
}

function renderCatalog() {
  layout(`
    <section data-testid="page-catalogo">
      <h1 data-testid="catalog-title">Catálogo</h1>
      <p class="lede">Escolha um item e acompanhe o carrinho no topo da página.</p>
      <div class="grid">
        ${PRODUCTS.map(
          (product) => `
            <article class="card product" data-testid="product-${product.id}">
              <h2>${product.name}</h2>
              <p class="muted">${product.blurb}</p>
              <div class="price" data-testid="price-${product.id}">${formatMoney(product.price)}</div>
              <button class="primary" type="button" data-testid="add-${product.id}" data-add="${product.id}">
                Adicionar
              </button>
            </article>
          `,
        ).join("")}
      </div>
    </section>
  `);

  app.querySelectorAll("[data-add]").forEach((button) => {
    button.addEventListener("click", () => {
      addToCart(button.getAttribute("data-add"));
      renderCatalog();
    });
  });
}

function renderCart() {
  const cart = getCart();
  const rows = cart
    .map((item) => {
      const product = PRODUCTS.find((entry) => entry.id === item.id);
      return `
        <tr data-testid="cart-row-${item.id}">
          <td>${product.name}</td>
          <td data-testid="cart-qty-${item.id}">${item.qty}</td>
          <td>${formatMoney(product.price * item.qty)}</td>
        </tr>
      `;
    })
    .join("");

  layout(`
    <section class="panel" data-testid="page-carrinho">
      <h1 data-testid="cart-title">Carrinho</h1>
      ${
        cart.length
          ? `
            <table class="table">
              <thead><tr><th>Item</th><th>Qtde</th><th>Subtotal</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
            <p class="price" data-testid="cart-total">Total: ${formatMoney(cartTotal())}</p>
            <div class="row-actions">
              <button class="ghost" type="button" data-testid="cart-continuar" data-go="/catalogo">Continuar comprando</button>
              <button class="primary" type="button" data-testid="cart-checkout" data-go="/checkout">Finalizar compra</button>
            </div>
          `
          : `<p class="muted" data-testid="cart-empty">Seu carrinho está vazio.</p>`
      }
    </section>
  `);
}

function renderCheckout() {
  layout(`
    <section class="panel" data-testid="page-checkout">
      <h1 data-testid="checkout-title">Checkout</h1>
      <p class="lede">Confirme os dados de entrega. O pedido só é gerado depois da confirmação.</p>
      <div id="checkout-alert"></div>
      <form data-testid="checkout-form">
        <label>
          Nome para entrega
          <input data-testid="checkout-nome" name="nome" />
        </label>
        <label>
          Endereço
          <input data-testid="checkout-endereco" name="endereco" />
        </label>
        <p class="price" data-testid="checkout-total">Total: ${formatMoney(cartTotal())}</p>
        <button class="primary" type="submit" data-testid="checkout-confirmar">Confirmar pedido</button>
      </form>
    </section>
  `);

  app.querySelector("[data-testid='checkout-form']").addEventListener("submit", (event) => {
    event.preventDefault();
    const result = placeOrder({
      nome: app.querySelector("[data-testid='checkout-nome']").value,
      endereco: app.querySelector("[data-testid='checkout-endereco']").value,
    });
    if (!result.ok) {
      app.querySelector("#checkout-alert").innerHTML =
        `<div class="alert error" data-testid="checkout-error">${result.message}</div>`;
      return;
    }
    location.hash = "#/confirmacao";
  });
}

function renderConfirmation() {
  const order = getLastOrder();
  layout(`
    <section class="panel" data-testid="page-confirmacao">
      <h1 data-testid="order-success">Pedido confirmado</h1>
      ${
        order
          ? `
            <p>Número do pedido: <strong data-testid="order-id">${order.id}</strong></p>
            <p data-testid="order-customer">Cliente: ${order.customer}</p>
            <p class="price" data-testid="order-total">Total: ${formatMoney(order.total)}</p>
            <button class="primary" type="button" data-testid="order-voltar" data-go="/catalogo">Voltar ao catálogo</button>
          `
          : `<p class="muted">Nenhum pedido recente.</p>`
      }
    </section>
  `);
}

async function renderLab() {
  const response = await fetch("/api/workspace");
  const workspace = await response.json();
  app.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <div class="brand">
          <strong>Laboratório Tosca</strong>
          <span>Modules, TestCases e ExecutionList deste projeto</span>
        </div>
        <nav class="nav">
          <a class="ghost" href="#/login">Ir para a loja</a>
        </nav>
      </header>
      <main class="page lab-grid">
        <aside class="card panel lab-nav">
          <p class="muted">Artefatos no estilo Tosca</p>
          ${workspace.modules.map((item) => `<a href="#/lab">${item.name}</a>`).join("")}
        </aside>
        <section class="card panel">
          <h1>Workspace de estudo</h1>
          <p class="lede">Estes arquivos imitam o repositório do Tosca Commander. A engine lê os Modules, aplica os TestCases e executa a lista.</p>
          <h2>ExecutionList</h2>
          <pre>${escapeHtml(JSON.stringify(workspace.executionList, null, 2))}</pre>
          <h2>TestCases</h2>
          <pre>${escapeHtml(JSON.stringify(workspace.testCases, null, 2))}</pre>
          <h2>Modules</h2>
          <pre>${escapeHtml(JSON.stringify(workspace.modules, null, 2))}</pre>
        </section>
      </main>
    </div>
  `;
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

window.addEventListener("hashchange", route);
route();
