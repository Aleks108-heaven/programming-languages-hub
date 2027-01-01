type Order = { id: string; lines: string[] };

// The consumer defines only the behaviour it needs
interface OrderStore {
  save(order: Order): Promise<void>;
}

class Checkout {
  readonly #store: OrderStore; // PostgreSQL in production, an in-memory fake in tests

  constructor(store: OrderStore) {
    this.#store = store;
  }

  async placeOrder(order: Order): Promise<void> {
    if (order.lines.length === 0) throw new Error("invalid order: no lines");
    await this.#store.save(order);
  }
}
