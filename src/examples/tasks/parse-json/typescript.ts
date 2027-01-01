type User = { name: string; age: number; tags: string[] };

function summary(text: string): string {
  try {
    const user = JSON.parse(text) as User; // a promise, not a check: see the note
    return `${user.name} ${user.age} ${user.tags.join(", ")}`;
  } catch (error) {
    if (error instanceof SyntaxError) return "not valid JSON";
    throw error;
  }
}

console.log(summary('{"name": "Ann", "age": 30, "tags": ["qa", "go"]}')); // Ann 30 qa, go
console.log(summary("{oops")); // not valid JSON
