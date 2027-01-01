export async function fetchAvatar(url) {
  return (await fetch(url)).arrayBuffer();
}
