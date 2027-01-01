#![allow(dead_code)]
struct User { id: u64 }
struct Order { id: u64, owner_id: u64 }

// [show]
fn get_order<'a>(orders: &'a [Order], id: u64, _user: &User) -> Option<&'a Order> {
    orders.iter().find(|order| order.id == id)
}
// [/show]
