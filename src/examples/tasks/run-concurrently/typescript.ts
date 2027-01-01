const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchData(name: string, ms: number): Promise<string> {
  await sleep(ms); // stands in for a network call
  return `${name} done`;
}

const results = await Promise.all([fetchData("users", 1000), fetchData("orders", 1000)]);
console.log(results); // ~1 s total, not 2
