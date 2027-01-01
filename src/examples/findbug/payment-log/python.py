import json
import logging
import os

log = logging.getLogger("payments")

# [show]
def charge(send, amount, card_token):
    key = os.environ["PAYMENT_KEY"]
    headers = {"Authorization": f"Bearer {key}", "Accept": "application/json"}
    body = {"amount": amount, "source": card_token}
    log.info("payment request: headers=%s amount=%s", headers, amount)  # [bug]
    response = send("/v1/charges", headers=headers, body=body)
    if response["status"] != "paid":
        raise RuntimeError("payment failed")
    return response["id"]
# [/show]
