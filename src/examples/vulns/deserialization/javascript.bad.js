export function loadSession(text) {
  return eval(`(${text})`); // runs whatever the sender wrote
}
