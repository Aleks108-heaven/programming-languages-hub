using System.Collections.Generic;
using System.Linq;

static class AccessControlBad
{
    record User(long Id);
    record Order(long Id, long OwnerId, decimal Total);

    // [show]
    static Order? GetOrder(IQueryable<Order> orders, long orderId, User currentUser) =>
        orders.SingleOrDefault(order => order.Id == orderId);
    // [/show]
}
