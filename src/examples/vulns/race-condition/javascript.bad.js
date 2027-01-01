export async function withdraw(db, accountId, amount) {
  const { balance } = await db.get("SELECT balance FROM accounts WHERE id = ?", [accountId]);
  if (balance < amount) throw new Error("not enough money");
  // while this waits, another request can read the same balance
  await db.run("UPDATE accounts SET balance = ? WHERE id = ?", [balance - amount, accountId]);
}
