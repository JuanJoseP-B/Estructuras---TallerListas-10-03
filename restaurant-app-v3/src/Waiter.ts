// clase del mozo, recibe el pedido y lo lleva a cocina y caja

import { OrderStatus } from "./types.js";
import { Restaurant } from "./Restaurant.js";
import { Kitchen } from "./Kitchen.js";
import { Cashier } from "./Cashier.js";

export class Waiter {
  private id: string;
  private name: string;
  private restaurant: Restaurant;

  constructor(id: string, name: string) {
    this.id = id;
    this.name = name;
    this.restaurant = Restaurant.getInstance();
  }

  // paso 2: mozo recoge el pedido y avisa a cocina y caja
  public takeOrder(orderId: string, kitchen: Kitchen, cashier: Cashier): void {
    const order = this.restaurant.findOrderById(orderId);
    if (!order) {
      this.restaurant.log("No existe ese pedido.");
      return;
    }
    if (order.status !== OrderStatus.REQUESTED) {
      this.restaurant.log("El pedido no esta en estado solicitado.");
      return;
    }
    this.restaurant.updateOrderStatus(orderId, OrderStatus.TAKEN_BY_WAITER);
    this.restaurant.log("Mozo " + this.name + " recogió el pedido " + orderId + ".");

    // manda a cocina y caja al mismo tiempo
    kitchen.receiveOrder(orderId);
    cashier.receiveOrder(orderId);
  }

  // paso 3c: mozo sirve el pedido cuando cocina avisa
  public serveOrder(orderId: string): void {
    const order = this.restaurant.findOrderById(orderId);
    if (!order) {
      this.restaurant.log("No existe ese pedido.");
      return;
    }
    if (order.status !== OrderStatus.READY_TO_SERVE) {
      this.restaurant.log("El pedido todavia no esta listo.");
      return;
    }
    this.restaurant.updateOrderStatus(orderId, OrderStatus.SERVED);
    this.restaurant.log("Mozo " + this.name + " sirvio el pedido en mesa " + order.tableNumber + ".");
  }

  // paso 5b: mozo le pide la cuenta a caja
  public requestBillFromCashier(orderId: string, cashier: Cashier): void {
    const order = this.restaurant.findOrderById(orderId);
    if (!order) {
      this.restaurant.log("No existe ese pedido.");
      return;
    }
    if (order.status !== OrderStatus.BILL_REQUESTED) {
      this.restaurant.log("El cliente aun no pidio la cuenta.");
      return;
    }
    this.restaurant.log("Mozo " + this.name + " pidio la cuenta a caja.");
    cashier.calculateTotal(orderId);
  }

  public getName(): string { return this.name; }
}
