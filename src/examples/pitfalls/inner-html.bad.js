const name = '<img src=x onerror="alert(1)">';   // imagine it came from a URL or a form
box.innerHTML = 'Hello, ' + name;                // parsed as HTML: the handler runs
