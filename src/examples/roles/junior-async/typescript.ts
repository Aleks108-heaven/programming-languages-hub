async function loadSequential(id: string) {
  const user = await getUser(id);
  const orders = await getOrders(id);   // waits for getUser to finish first
  return { user, orders };
}

async function loadConcurrent(id: string) {
  const [user, orders] = await Promise.all([getUser(id), getOrders(id)]);
  return { user, orders };              // about one round trip instead of two
}
