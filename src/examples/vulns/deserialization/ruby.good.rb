require "json"

def load_session(data)
  session = JSON.parse(data, symbolize_names: true)
  raise ArgumentError, "bad session" unless session in { user_id: Integer }

  { user_id: session[:user_id] }
end
