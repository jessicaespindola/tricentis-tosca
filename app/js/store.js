const USERS = [
  { email: "ana@loja.local", password: "Senha123", name: "Ana Souza" },
  { email: "bruno@loja.local", password: "Senha123", name: "Bruno Lima" },
];

export const PRODUCTS = [
  {
    id: "caderno",
    name: "Caderno A5",
    price: 24.9,
    blurb: "Capa dura, 80 folhas pontilhadas.",
  },
  {
    id: "caneta",
    name: "Caneta Tinteiro",
    price: 39.9,
    blurb: "Pena média, tinta azul permanente.",
  },
  {
    id: "mochila",
    name: "Mochila Urbana",
    price: 189.9,
    blurb: "Compartimento para notebook de 14 polegadas.",
  },
];

const KEYS = {
  session: "aurora.session",
  cart: "aurora.cart",
  order: "aurora.order",
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getSession() {
  return read(KEYS.session, null);
}

export function login(email, password) {
  const user = USERS.find(
    (item) => item.email === email.trim().toLowerCase() && item.password === password,
  );
  if (!user) {
    return { ok: false, message: "E-mail ou senha inválidos." };
  }
  write(KEYS.session, { email: user.email, name: user.name });
  return { ok: true, user };
}

export function logout() {
  localStorage.removeItem(KEYS.session);
}

export function getCart() {
  return read(KEYS.cart, []);
}

export function cartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

export function cartTotal() {
  return getCart().reduce((sum, item) => {
    const product = PRODUCTS.find((entry) => entry.id === item.id);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
}

export function addToCart(productId) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: productId, qty: 1 });
  }
  write(KEYS.cart, cart);
}

export function clearCart() {
  write(KEYS.cart, []);
}

export function placeOrder({ nome, endereco }) {
  const session = getSession();
  const cart = getCart();
  if (!session) {
    return { ok: false, message: "Faça login para finalizar a compra." };
  }
  if (!cart.length) {
    return { ok: false, message: "O carrinho está vazio." };
  }
  if (!nome.trim() || !endereco.trim()) {
    return { ok: false, message: "Preencha nome e endereço de entrega." };
  }

  const order = {
    id: `AUR-${Date.now().toString().slice(-6)}`,
    customer: nome.trim(),
    address: endereco.trim(),
    email: session.email,
    items: cart,
    total: cartTotal(),
    createdAt: new Date().toISOString(),
  };
  write(KEYS.order, order);
  clearCart();
  return { ok: true, order };
}

export function getLastOrder() {
  return read(KEYS.order, null);
}

export function formatMoney(value) {
  return value
    .toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
    .replace(/\u00a0/g, " ");
}

export function resetAppState() {
  localStorage.removeItem(KEYS.session);
  localStorage.removeItem(KEYS.cart);
  localStorage.removeItem(KEYS.order);
}
