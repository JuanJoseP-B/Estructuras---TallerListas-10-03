// tipos para el sistema de pedidos

export enum OrderStatus {
  REQUESTED = "REQUESTED",
  TAKEN_BY_WAITER = "TAKEN_BY_WAITER",
  IN_KITCHEN = "IN_KITCHEN",
  READY_TO_SERVE = "READY_TO_SERVE",
  SERVED = "SERVED",
  BILL_REQUESTED = "BILL_REQUESTED",
  BILL_CALCULATED = "BILL_CALCULATED",
  PAID = "PAID",
}

// un producto del menu
export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

// la boleta que genera caja
export interface Receipt {
  orderId: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  generatedAt: Date;
}

// el pedido principal
export interface Order {
  id: string;
  tableNumber: number;
  customerId: string;
  items: OrderItem[];
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
  receipt?: Receipt;
}
