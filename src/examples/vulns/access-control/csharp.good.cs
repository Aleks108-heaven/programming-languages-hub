using System.Collections.Generic;
using System.Linq;

static class AccessControlGood
{
    record User(long Id);
    record Order(long Id, long OwnerId, decimal Total);

    // [show]
    static Order GetOrder(IQueryable<Order> orders, long orderId, User currentUser) =>
        orders.SingleOrDefault(order =>
            order.Id == orderId && order.OwnerId == currentUser.Id) // id from the session
        ?? throw new KeyNotFoundException("order not found");
    // [/show]
}
