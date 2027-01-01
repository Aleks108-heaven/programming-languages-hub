from sqlalchemy import select
from sqlalchemy.orm import selectinload

# N+1: one query for the orders, then one more per order for its customer
orders = session.scalars(select(Order)).all()
for order in orders:
    print(order.customer.name)      # lazy load -> an extra query each time

# Fixed: load all customers up front (2 queries in total)
stmt = select(Order).options(selectinload(Order.customer))
for order in session.scalars(stmt):
    print(order.customer.name)
