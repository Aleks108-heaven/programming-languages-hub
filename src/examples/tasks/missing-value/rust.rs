use std::collections::HashMap;

fn email_domain<'a>(emails: &HashMap<&str, &'a str>, user: &str) -> Option<&'a str> {
    let (_, domain) = emails.get(user)?.split_once('@')?; // ? returns None early
    Some(domain)
}

fn main() {
    let emails = HashMap::from([("ann", "ann@example.com")]);
    println!("{}", email_domain(&emails, "ann").unwrap_or("no email")); // example.com
    println!("{}", email_domain(&emails, "bob").unwrap_or("no email")); // no email
}
