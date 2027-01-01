const name = '<img src=x onerror="alert(1)">';   // the same untrusted input
box.textContent = 'Hello, ' + name;              // shown as plain text, never parsed as HTML
