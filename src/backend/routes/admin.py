from fastapi import APIRouter, Depends, HTTPException
from backend.config import auth
from backend.database import usersCollection, ordersCollection, itemsCollection
from backend.schemas.admin import delete_item_form, change_item_info_form, create_item_form, change_status_form, delete_user_form
from bson import ObjectId
from backend.parsers import activate_parser as parser
import asyncio

router = APIRouter(prefix="/admin", tags=["admin"])

async def validate_status(token):
    user = await usersCollection.find_one({"email" : token.sub})
    status = (user["role"] == "admin")
    
    return status

@router.get("/users-list")
async def users_list(token = Depends(auth.access_token_required)):
    if not await validate_status(token):
        raise HTTPException(status_code=403, detail="You dont have permission")
    
    users = usersCollection.find()
    usersList = await users.to_list(length=None)
    
    for user in usersList:
        user["_id"] = ""
        user["password"] = ""
        user["address"] = ""
    
    return {"status" : "ok", 
            "users" : usersList}

@router.get("/orders-list")
async def orders_list(token = Depends(auth.access_token_required)):
    if not await validate_status(token):
        raise HTTPException(status_code=403, detail="You dont have permission")
    
    orders = ordersCollection.find()
    ordersList = await orders.to_list(length=None)
    
    for order in ordersList:
        order["_id"] = ""
    
    return {"status" : "ok", 
            "orders" : ordersList}

@router.post("/change-order-status")
async def change_order_status(creds : change_status_form, token = Depends(auth.access_token_required)):
    if not await validate_status(token):
        raise HTTPException(status_code=403, detail="You dont have permission")
    
    await ordersCollection.update_one({"number" : creds.order_id}, 
                                {"$set" : {"status" : creds.new_status}})
    
    return {"status" : "ok"}

@router.get("/items-list")
async def items_list(token = Depends(auth.access_token_required)):
    if not await validate_status(token):
        raise HTTPException(status_code=403, detail="You dont have permission")
    
    items = itemsCollection.find()
    itemsList = await items.to_list(length=None)
    
    for item in itemsList:
        item["_id"] = str(item["_id"])
    
    return {"status" : "ok",
            "items" : itemsList}

@router.post("/change-item-info")
async def change_item_info(creds : change_item_info_form, token = Depends(auth.access_token_required)):
    if not await validate_status(token):
        raise HTTPException(status_code=403, detail="You dont have permission")
    
    result = await itemsCollection.update_one(
                    {"_id": ObjectId(creds.id)},
                    {"$set": {
                            "name": creds.name,
                            "description": creds.description,
                            "image": creds.imageLink,
                            "price": creds.price,
                    }},
                )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    
    return {"status" : "ok"}

@router.post("/add-new-item")
async def add_new_item(creds : create_item_form, token = Depends(auth.access_token_required)):
    if not await validate_status(token):
        raise HTTPException(status_code=403, detail="You dont have permission")
    
    await itemsCollection.insert_one({
        "name": creds.name,
        "subtitle": creds.subtitle,
        "description": creds.description,
        "image": creds.image,
        "url": creds.url,
        "price": creds.price,
        "brand": creds.brand,
        "type": creds.type,
    })
    return {"status" : "ok"}

@router.post("/delete-item")
async def delete_item(creds: delete_item_form, token = Depends(auth.access_token_required)):
    if not await validate_status(token):
        raise HTTPException(status_code=403, detail="You dont have permission")
    
    await itemsCollection.delete_one({"name" : creds.item_name})
    
    return {"status" : "ok"}

@router.post("/parse-items")
async def parse_items(token = Depends(auth.access_token_required)):
    if not await validate_status(token):
        raise HTTPException(status_code=403, detail="You dont have permission")
    
    await asyncio.to_thread(parser.activate_parser)
    return {"status" : "ok"}
    
@router.post("/block-user")
async def block_user(creds : delete_user_form, token = Depends(auth.access_token_required)):
    if not await validate_status(token):
        raise HTTPException(status_code=403, detail="You dont have permission")
    
    user = await usersCollection.find_one({"email": creds.email})

    new_status = not user.get("blocked", False)

    await usersCollection.update_one(
        {"email": creds.email},
        {"$set": {"blocked": new_status}}
    )

    return {"status" : "ok"}
