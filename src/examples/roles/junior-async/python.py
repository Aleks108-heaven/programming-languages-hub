import asyncio

async def load_sequential(user_id):
    user = await get_user(user_id)
    orders = await get_orders(user_id)  # waits for get_user to finish first
    return user, orders

async def load_concurrent(user_id):
    async with asyncio.TaskGroup() as group:  # if one fails, the other is cancelled
        user = group.create_task(get_user(user_id))
        orders = group.create_task(get_orders(user_id))
    return user.result(), orders.result()  # about one round trip instead of two
