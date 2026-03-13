// caja: recibe el pedido, espera y calcula el total cuando le piden

import { Order, OrderStatus, Receipt } from "./types.js";
import { Restaurant } from "./Restaurant.js";

export class Cashier {
  private restaurant: Restaurant;
  // pedidos que estan esperando para cobrar
  private waitingOrders: string[] = [];
  // igv del peru
  private static readonly TAX_RATE = 0.18;

  constructor() {
    this.restaurant = Restaurant.getInstance();
  }

  // paso 4: caja recibe el pedido y espera
  public receiveOrder(orderId: string): void {
    this.waitingOrders.push(orderId);
    this.restaurant.log("Caja recibio el pedido " + orderId + " y esta esperando.");
  }

  // paso 6: calcula el total y genera la boleta
  public calculateTotal(orderId: string): void {
    const order = this.restaurant.findOrderById(orderId);
    if (!order) {
      this.restaurant.log("No existe ese pedido en caja.");
      return;
    }
    if (order.status !== OrderStatus.BILL_REQUESTED) {
      this.restaurant.log("Nadie pidio la cuenta de ese pedido.");
      return;
    }

    // calcula subtotal sumando precio * cantidad de cada item
    const subtotal = this.calcularSubtotal(order);
    const tax = subtotal * Cashier.TAX_RATE;
    const total = subtotal + tax;

    // crea el objeto boleta
    const receipt: Receipt = {
      orderId: order.id,
      items: [...order.items],
      subtotal: subtotal,
      tax: tax,
      total: total,
      generatedAt: new Date(),
    };

    order.receipt = receipt;
    this.restaurant.updateOrderStatus(orderId, OrderStatus.BILL_CALCULATED);

    // saca el pedido de la lista de espera
    const index = this.waitingOrders.indexOf(orderId);
    if (index > -1) this.waitingOrders.splice(index, 1);

    this.restaurant.log(
      "Caja calculo el total. Subtotal: S/ " + subtotal.toFixed(2) +
      " | IGV: S/ " + tax.toFixed(2) +
      " | Total: S/ " + total.toFixed(2)
    );

    // manda evento para que el HTML muestre la boleta
    const event = new CustomEvent("receipt-generated", { detail: receipt });
    document.dispatchEvent(event);
  }

  // suma todos los items del pedido
  private calcularSubtotal(order: Order): number {
    return order.items.reduce(function(sum, item) {
      return sum + item.price * item.quantity;
    }, 0);
  }

  public getWaitingOrders(): string[] {
    return [...this.waitingOrders];
  }
}
