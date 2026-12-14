from pydantic import BaseModel, EmailStr

class order_item(BaseModel):
    quantity: int
    itemName: str
    imageLink: str
    price: float

class orderSchema(BaseModel):
    items: list[order_item]
    totalPrice: float
    phone: str
    email: EmailStr

class cartSchema(BaseModel):
    items: list[order_item]