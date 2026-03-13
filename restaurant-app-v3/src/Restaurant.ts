// clase principal que maneja la lista de pedidos
// es un singleton para que todos usen la misma instancia

import { Order, OrderStatus } from "./types.js";

export class Restaurant {
  private orders: Order[] = [];
  private static instance: Restaurant;

  private constructor() {}

  // solo una instancia, si no existe se crea
  public static getInstance(): Restaurant {
    if (!Restaurant.instance) {
      Restaurant.instance = new Restaurant();
    }
    return Restaurant.instance;
  }

  // agrega pedido al array
  public addOrder(order: Order): void {
    this.orders.push(order);
    this.log("Pedido " + order.id + " agregado.");
  }

  // cambia el estado del pedido
  public updateOrderStatus(orderId: string, status: OrderStatus): boolean {
    const order = this.findOrderById(orderId);
    if (!order) {
      this.log("Error: no se encontro el pedido " + orderId);
      return false;
    }
    order.status = status;
    order.updatedAt = new Date();
    return true;
  }

  // busca pedido por id
  public findOrderById(orderId: string): Order | undefined {
    return this.orders.find(function(o) { return o.id === orderId; });
  }

  // devuelve todos los pedidos
  public getAllOrders(): Order[] {
    return [...this.orders];
  }

  // manda el mensaje al log del HTML
  public log(message: string): void {
    const event = new CustomEvent("restaurant-log", { detail: message });
    document.dispatchEvent(event);
  }
}
