export function showComment(list, text) {
  const item = document.createElement("li");
  item.textContent = text; // always plain text
  list.append(item);
}
