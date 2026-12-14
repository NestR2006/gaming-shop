from fastapi import APIRouter, Depends
from backend.config import auth
from backend.database import usersCollection, ordersCollection
from backend.schemas.user import UserChangeInfoSchema

router = APIRouter(prefix="/user", tags=["user"])

@router.get("/orders")
async def get_user_orders(token = Depends(auth.access_token_required)):
    orders = ordersCollection.find({"email" : token.sub})
    ordersList = await orders.to_list(length=None)
    
    for order in ordersList:
        order["_id"] = ""
    
    return {"status" : "ok",
            "orders" : ordersList}

@router.get("/info")
async def get_user_info(token = Depends(auth.access_token_required)):
    user = await usersCollection.find_one({"email" : token.sub})
    
    return {"status" : "ok", 
            "info": {
                "firstName" : user["firstName"],
                "lastName" : user["lastName"],
                "email" : user["email"],
                "phone" : user["phone"],
                "zip": user["zip"],
                "country": user["country"],
                "city" : user["city"],
                "address" : user["address"]
            }}

@router.post("/change-info")
async def change_user_info(creds: UserChangeInfoSchema,token = Depends(auth.access_token_required)):
    await usersCollection.update_one({"email" : token.sub}, 
    {"$set": {
        "firstName" : creds.firstName,
        "lastName" : creds.lastName,
        "email" : creds.email,
        "phone" : creds.phone,
        "zip": creds.zip,
        "country": creds.country,
        "city" : creds.city,
        "address" : creds.address
    }})
    return {"status" : "ok"}