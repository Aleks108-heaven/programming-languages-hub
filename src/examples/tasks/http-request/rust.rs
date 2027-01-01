use std::env;
use std::time::Duration;

fn get_text(agent: &ureq::Agent, url: &str) -> Result<String, ureq::Error> { // crate: ureq
    match agent.get(url).call() {
        Ok(mut response) => response.body_mut().read_to_string(),
        Err(ureq::Error::StatusCode(code)) => Ok(format!("status {code}")),
        Err(error) => Err(error),
    }
}

fn main() -> Result<(), ureq::Error> {
    let api_url = env::var("API_URL").unwrap_or("http://localhost:8000".into());
    let config = ureq::Agent::config_builder().timeout_global(Some(Duration::from_secs(5)));
    let agent: ureq::Agent = config.build().into();
    println!("{}", get_text(&agent, &format!("{api_url}/greeting"))?); // hello
    println!("{}", get_text(&agent, &format!("{api_url}/missing"))?); // status 404
    Ok(())
}
