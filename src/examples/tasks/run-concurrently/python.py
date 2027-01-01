import asyncio

async def fetch(name: str, seconds: float) -> str:
    await asyncio.sleep(seconds)  # stands in for a network call
    return f"{name} done"

async def main() -> None:
    results = await asyncio.gather(fetch("users", 1), fetch("orders", 1))
    print(results)  # ~1 s total, not 2

asyncio.run(main())
