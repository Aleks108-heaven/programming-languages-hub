require "securerandom"

def reset_token
  SecureRandom.urlsafe_base64(32) # 256 bits
end
