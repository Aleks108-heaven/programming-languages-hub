type User = { email: string; active: boolean };

// Translated line by line from another language: works, but not idiomatic
function emailsLoop(users: User[]): string[] {
  const result: string[] = [];
  for (let i = 0; i < users.length; i++) {
    if (users[i].active === true) {
      result.push(users[i].email.toLowerCase());
    }
  }
  return result;
}

// Idiomatic: say what you want, not how to walk the array
const emails = (users: User[]) =>
  users.filter((u) => u.active).map((u) => u.email.toLowerCase());
