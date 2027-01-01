#![allow(dead_code)]
struct User { id: u64 }
struct Order { id: u64, owner_id: u64 }

// [show]
fn get_order<'a>(orders: &'a [Order], id: u64, user: &User) -> Option<&'a Order> {
    // the user comes from the session, not the request
    orders.iter().find(|order| order.id == id && order.owner_id == user.id)
}
// [/show]
