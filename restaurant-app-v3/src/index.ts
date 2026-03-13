// archivo principal, conecta los botones con las clases

import { Customer } from "./Customer.js";
import { Waiter } from "./Waiter.js";
import { Kitchen } from "./Kitchen.js";
import { Cashier } from "./Cashier.js";
import { Restaurant } from "./Restaurant.js";
import { OrderItem, OrderStatus, Receipt } from "./types.js";

// crear los actores
const restaurant = Restaurant.getInstance();
const waiter = new Waiter("W001", "Pedro");
const kitchen = new Kitchen();
const cashier = new Cashier();

// pedido activo y cliente activo
let currentOrderId: string | null = null;
let currentCustomer: Customer | null = null;

// los 6 platos del menu
const menuItems: OrderItem[] = [
  { id: "M001", name: "Hamburguesa clasica",   price: 18.000, quantity: 0 },
  { id: "M002", name: "Pizza personal",         price: 22.500, quantity: 0 },
  { id: "M003", name: "Pollo broaster x6",      price: 25.000, quantity: 0 },
  { id: "M004", name: "Hot dog doble",           price: 12.000, quantity: 0 },
  { id: "M005", name: "Papas fritas grandes",   price:  9.500, quantity: 0 },
  { id: "M006", name: "Combo nuggets x10",      price: 16.000, quantity: 0 },
];

// copia del menu para cada pedido nuevo
let selectedItems: OrderItem[] = menuItems.map(function(i) { return Object.assign({}, i); });

// funcion para agarrar elementos del dom
function getId(id: string): HTMLElement {
  return document.getElementById(id) as HTMLElement;
}

// activa un boton
function activar(id: string): void {
  const btn = document.getElementById(id) as HTMLButtonElement;
  if (btn) btn.disabled = false;
}

// desactiva un boton
function desactivar(id: string): void {
  const btn = document.getElementById(id) as HTMLButtonElement;
  if (btn) btn.disabled = true;
}

// agrega una linea al registro de eventos
function agregarLog(texto: string): void {
  const box = getId("registro-eventos");
  const hora = new Date().toLocaleTimeString("es-PE");
  const linea = document.createElement("p");
  linea.className = "log-linea";
  linea.textContent = "[" + hora + "] " + texto;
  box.appendChild(linea);
  // hace scroll hacia abajo para ver lo ultimo
  box.scrollTop = box.scrollHeight;
}

// muestra la boleta en el HTML
function mostrarBoleta(boleta: Receipt): void {
  const div = getId("boleta-box");
  div.style.display = "block";

  let filas = "";
  boleta.items.forEach(function(item) {
    filas += "<tr><td>" + item.name + "</td><td>" + item.quantity + "</td><td>S/ " + item.price.toFixed(2) + "</td><td>S/ " + (item.price * item.quantity).toFixed(2) + "</td></tr>";
  });

  div.innerHTML =
    "<b>Boleta de pago</b><br>" +
    "<small>Pedido: " + boleta.orderId + " | " + boleta.generatedAt.toLocaleString("es-PE") + "</small>" +
    "<table class='boleta-tabla'>" +
    "<thead><tr><th>Producto</th><th>Cant.</th><th>Precio</th><th>Total</th></tr></thead>" +
    "<tbody>" + filas + "</tbody>" +
    "</table>" +
    "<p>Subtotal: S/ " + boleta.subtotal.toFixed(2) + "</p>" +
    "<p>IGV (18%): S/ " + boleta.tax.toFixed(2) + "</p>" +
    "<p><b>Total: S/ " + boleta.total.toFixed(2) + "</b></p>";
}

// dibuja los platos del menu con sus botones de cantidad
function dibujarMenu(): void {
  const contenedor = getId("lista-platos");
  contenedor.innerHTML = "";

  selectedItems.forEach(function(plato, i) {
    const fila = document.createElement("tr");
    fila.innerHTML =
      "<td>" + plato.name + "</td>" +
      "<td>S/ " + plato.price.toFixed(2) + "</td>" +
      "<td>" +
        "<button class='btn-cant' onclick='restar(" + i + ")'>-</button>" +
        "<span id='cant-" + plato.id + "'>" + plato.quantity + "</span>" +
        "<button class='btn-cant' onclick='sumar(" + i + ")'>+</button>" +
      "</td>";
    contenedor.appendChild(fila);
  });
}

// suma uno al plato seleccionado
(window as any).sumar = function(i: number): void {
  selectedItems[i].quantity++;
  const span = getId("cant-" + selectedItems[i].id);
  if (span) span.textContent = String(selectedItems[i].quantity);
};

// resta uno si la cantidad es mayor a 0
(window as any).restar = function(i: number): void {
  if (selectedItems[i].quantity > 0) {
    selectedItems[i].quantity--;
    const span = getId("cant-" + selectedItems[i].id);
    if (span) span.textContent = String(selectedItems[i].quantity);
  }
};

// escucha los logs que mandan las clases
document.addEventListener("restaurant-log", function(e: Event) {
  const msg = (e as CustomEvent<string>).detail;
  agregarLog(msg);
});

// cuando caja genera la boleta la muestra
document.addEventListener("receipt-generated", function(e: Event) {
  const boleta = (e as CustomEvent<Receipt>).detail;
  mostrarBoleta(boleta);
});

// --- botones del flujo ---

// paso 1: solicitar pedido
getId("btn-solicitar").addEventListener("click", function() {
  const nombre = (getId("input-nombre") as HTMLInputElement).value.trim();
  const mesa = parseInt((getId("select-mesa") as HTMLSelectElement).value);

  if (!nombre) {
    alert("Ingrese el nombre del cliente.");
    return;
  }
  const elegidos = selectedItems.filter(function(p) { return p.quantity > 0; });
  if (elegidos.length === 0) {
    alert("Seleccione al menos un plato.");
    return;
  }

  currentCustomer = new Customer("C" + Date.now(), nombre);
  const order = currentCustomer.requestOrder(mesa, elegidos);
  currentOrderId = order.id;

  getId("pedido-actual").textContent = order.id;
  desactivar("btn-solicitar");
  activar("btn-elaborar");
});

// paso 2 y 3a: mozo recoge y cocina empieza
getId("btn-elaborar").addEventListener("click", function() {
  if (!currentOrderId) return;
  // mozo recoge el pedido
  waiter.takeOrder(currentOrderId, kitchen, cashier);
  desactivar("btn-elaborar");
  activar("btn-listo");
});

// paso 3b: cocina termina
getId("btn-listo").addEventListener("click", function() {
  if (!currentOrderId) return;
  kitchen.finishPreparation(currentOrderId);
  // mozo sirve automaticamente cuando cocina avisa
  waiter.serveOrder(currentOrderId);
  desactivar("btn-listo");
  activar("btn-cuenta");
});

// paso 5 y 6: cliente pide cuenta, mozo la tramita, caja calcula
getId("btn-cuenta").addEventListener("click", function() {
  if (!currentOrderId || !currentCustomer) return;
  currentCustomer.requestBill(currentOrderId);
  waiter.requestBillFromCashier(currentOrderId, cashier);
  desactivar("btn-cuenta");
  activar("btn-pagar");
});

// paso 7: cliente paga
getId("btn-pagar").addEventListener("click", function() {
  if (!currentOrderId || !currentCustomer) return;
  currentCustomer.payOrder(currentOrderId);
  desactivar("btn-pagar");
  activar("btn-nuevo");
});

// reinicia todo para un nuevo pedido
getId("btn-nuevo").addEventListener("click", function() {
  currentOrderId = null;
  currentCustomer = null;

  (getId("input-nombre") as HTMLInputElement).value = "";
  (getId("select-mesa") as HTMLSelectElement).value = "1";

  // resetea las cantidades del menu
  selectedItems = menuItems.map(function(i) { return Object.assign({}, i); });
  dibujarMenu();

  getId("pedido-actual").textContent = "---";
  getId("boleta-box").style.display = "none";
  getId("boleta-box").innerHTML = "";
  getId("registro-eventos").innerHTML = "";

  activar("btn-solicitar");
  ["btn-elaborar", "btn-listo", "btn-cuenta", "btn-pagar", "btn-nuevo"].forEach(desactivar);
  agregarLog("Sistema reiniciado.");
});

// al cargar la pagina, deja solo el primer boton activo
window.addEventListener("DOMContentLoaded", function() {
  dibujarMenu();
  ["btn-elaborar", "btn-listo", "btn-cuenta", "btn-pagar", "btn-nuevo"].forEach(desactivar);
  agregarLog("Sistema listo. Complete los datos y solicite un pedido.");
});
