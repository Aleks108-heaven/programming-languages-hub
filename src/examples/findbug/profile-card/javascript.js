const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// [show]
export function profileCard(user) {
  const year = new Date(user.joined).getFullYear();
  const parts = [
    `<h2>${escapeHtml(user.name)}</h2>`,
    `<p>Member since ${year}</p>`,
    `<p>${user.bio}</p>`, // [bug]
    `<a href="/users/${encodeURIComponent(user.id)}">Posts</a>`,
  ];
  return `<article>${parts.join("")}</article>`;
}
// [/show]
