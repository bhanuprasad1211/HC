class OrderStorage:
    def __init__(self):
        self.orders = []
        self.next_id = 1

    def add_order(self, order, owner):
        new_order = {
            "id": self.next_id,
            "item": order.item,
            "amount": order.amount,
            "owner": owner
        }

        self.orders.append(new_order)
        self.next_id += 1

        return new_order

    def get_orders(self, owner):
        return [
            order for order in self.orders
            if order["owner"] == owner
        ]