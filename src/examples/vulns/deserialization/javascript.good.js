export function loadSession(text) {
  const session = JSON.parse(text); // data only
  if (!Number.isInteger(session?.userId)) throw new TypeError("unexpected session format");
  return { userId: session.userId }; // copy only the fields you expect
}
