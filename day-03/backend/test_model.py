from models import OrderCreate
from pydantic import ValidationError

# Valid order
order = OrderCreate(
    item="Keyboard",
    amount=1500
)

print("Valid order:", order)

# Invalid order
try:
    bad_order = OrderCreate(
        item="",
        amount=-500
    )
except ValidationError as error:
    print("Invalid order:")
    print(error)