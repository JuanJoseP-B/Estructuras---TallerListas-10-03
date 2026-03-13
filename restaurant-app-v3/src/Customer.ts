// clase del cliente, el que pide y paga

import { Order, OrderItem, OrderStatus } from "./types.js";
import { Restaurant } from "./Restaurant.js";

export class Customer {
  private id: string;
  private name: string;
  private restaurant: Restaurant;

  constructor(id: string, name: string) {
    this.id = id;
    this.name = name;
    this.restaurant = Restaurant.getInstance();
  }

  // paso 1: cliente solicita el pedido
  public requestOrder(tableNumber: number, items: OrderItem[]): Order {
    const order: Order = {
      id: "ORD-" + Date.now(),
      tableNumber: tableNumber,
      customerId: this.id,
      items: items,
      status: OrderStatus.REQUESTED,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.restaurant.addOrder(order);
    this.restaurant.log("Cliente " + this.name + " solicito pedido en mesa " + tableNumber + ".");
    return order;
  }

  // paso 5: cliente pide la cuenta
  public requestBill(orderId: string): void {
    const order = this.restaurant.findOrderById(orderId);
    if (!order) {
      this.restaurant.log("No existe ese pedido.");
      return;
    }
    if (order.status !== OrderStatus.SERVED) {
      this.restaurant.log("El pedido aun no fue servido.");
      return;
    }
    this.restaurant.updateOrderStatus(orderId, OrderStatus.BILL_REQUESTED);
    this.restaurant.log("Cliente " + this.name + " solicito la cuenta.");
  }

  // paso 7: cliente paga
  public payOrder(orderId: string): void {
    const order = this.restaurant.findOrderById(orderId);
    if (!order) {
      this.restaurant.log("No existe ese pedido.");
      return;
    }
    if (order.status !== OrderStatus.BILL_CALCULATED) {
      this.restaurant.log("La cuenta aun no fue calculada.");
      return;
    }
    this.restaurant.updateOrderStatus(orderId, OrderStatus.PAID);
    this.restaurant.log("Cliente " + this.name + " pago el pedido. Proceso terminado.");
  }

  public getId(): string { return this.id; }
  public getName(): string { return this.name; }
}
