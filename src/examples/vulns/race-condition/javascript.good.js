export async function withdraw(db, accountId, amount) {
  const { changes } = await db.run(
    "UPDATE accounts SET balance = balance - ? WHERE id = ? AND balance >= ?",
    [amount, accountId, amount],
  ); // one step: check and change together
  if (changes === 0) throw new Error("not enough money");
}
