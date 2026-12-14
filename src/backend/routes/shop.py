from fastapi import APIRouter, Depends, HTTPException
from backend.config import auth
from backend.database import ordersCollection, cartsCollection, itemsCollection
import datetime
import secrets
from backend.schemas.shop import orderSchema, cartSchema

router = APIRouter(prefix="/shop", tags=["shop"])

def generate_order_number() -> str:
    date_part = datetime.datetime.now().strftime("%Y%m%d")
    rand_part = secrets.randbelow(1_000_000)
    return f"{date_part}-{rand_part:06d}"

@router.post("/make-order")
async def make_order(creds: orderSchema):
    orderNumber = generate_order_number()
    
    await ordersCollection.insert_one({
        "email": creds.email,
        "phone": creds.phone,
        "items": [item.model_dump() for item in creds.items],
        "status": "pending",
        "totalPrice": creds.totalPrice,
        "number" : orderNumber,
    })
    
    return {"status": "ok"}

@router.post("/save-cart")
async def save_cart(creds: cartSchema, token = Depends(auth.access_token_required)):
    cart = await cartsCollection.find_one({"email" : token.sub})
    
    if not cart:
        await cartsCollection.insert_one({
                "email": token.sub,
                "cart": [item.model_dump() for item in creds.items]
            })
    else:
        await cartsCollection.update_one({"email" : token.sub}, 
                                         {"$set": {"cart": [item.model_dump() for item in creds.items]}})
    return {"status": "ok"}

@router.get("/get-cart")
async def get_cart(token = Depends(auth.access_token_required)):
    cart = await cartsCollection.find_one({"email" : token.sub})
    
    if not cart:
        raise HTTPException(status_code=404, detail="Cart was not found")
    
    return {"status" : "ok", "cart" : cart["cart"]}

@router.get("/items")
async def get_items(type: str):
    if(type == "every"):
        items = itemsCollection.find()
    else:
        items = itemsCollection.find({"type" : type})
    
    buf = await items.to_list(length=None)
    for item in buf:
        item["_id"] = str(item["_id"])
    
    return {"status" : "ok", 
            "items" : buf}