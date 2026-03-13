// cocina: recibe el pedido, lo prepara y avisa cuando esta listo

import { OrderStatus } from "./types.js";
import { Restaurant } from "./Restaurant.js";

export class Kitchen {
  private restaurant: Restaurant;
  // array con los pedidos que estan en preparacion
  private pendingOrders: string[] = [];

  constructor() {
    this.restaurant = Restaurant.getInstance();
  }

  // recibe el pedido y lo mete al array
  public receiveOrder(orderId: string): void {
    this.pendingOrders.push(orderId);
    this.restaurant.updateOrderStatus(orderId, OrderStatus.IN_KITCHEN);
    this.restaurant.log("Cocina recibio el pedido " + orderId + " y empezo a prepararlo.");
  }

  // cuando termina saca el pedido del array y cambia estado
  public finishPreparation(orderId: string): void {
    const index = this.pendingOrders.indexOf(orderId);
    if (index === -1) {
      this.restaurant.log("Ese pedido no esta en cocina.");
      return;
    }
    const order = this.restaurant.findOrderById(orderId);
    if (!order || order.status !== OrderStatus.IN_KITCHEN) {
      this.restaurant.log("El pedido no se esta preparando.");
      return;
    }
    // saca el pedido de la lista de pendientes
    this.pendingOrders.splice(index, 1);
    this.restaurant.updateOrderStatus(orderId, OrderStatus.READY_TO_SERVE);
    this.restaurant.log("Cocina termino el pedido " + orderId + ". Listo para servir.");
  }

  public getPendingOrders(): string[] {
    return [...this.pendingOrders];
  }
}
