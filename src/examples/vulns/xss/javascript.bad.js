export function showComment(list, text) {
  const item = document.createElement("li");
  item.innerHTML = text; // parsed as HTML
  list.append(item);
}
