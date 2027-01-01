const emails = new Map([["ann", "ann@example.com"]]);

function emailDomain(user: string): string | undefined {
  return emails.get(user)?.split("@")[1]; // ?. stops at undefined
}

console.log(emailDomain("ann") ?? "no email"); // example.com
console.log(emailDomain("bob") ?? "no email"); // no email
