from fastapi import APIRouter, HTTPException, Response, Depends
import hashlib
from backend.schemas.auth import login_form, registration_form
from backend.config import auth, config
from backend.database import usersCollection

router = APIRouter(prefix="/auth", tags=["auth"])

def hash_password(password: str):
    hashed_buf = hashlib.sha256(password.encode())
    return hashed_buf.hexdigest()


@router.post("/login")
async def login(creds: login_form, response: Response):
    user = await usersCollection.find_one({"email" : creds.email})
    
    if not user:
        raise HTTPException(status_code=402, detail="wrong email or password")
    
    hashed_password = hash_password(creds.password)
    
    if hashed_password == user["password"]:
        token = auth.create_access_token(uid=user["email"])
        response.set_cookie(key=config.JWT_ACCESS_COOKIE_NAME , value=token)
    else:
        raise HTTPException(status_code=402, detail="wrong email or password")
    
    if user.get("blocked", False):
        raise HTTPException(
            status_code=401,
            detail="Account has been blocked"
        )
    
    return {"status": "ok"}

@router.post("/registration")
async def registration(creds: registration_form):
    user = await usersCollection.find_one({"email" : creds.email})
    
    if not user:
        hashedPassword = hash_password(creds.password)
        
        await usersCollection.insert_one({
            "firstName": creds.firstName,
            "lastName": creds.lastName,
            "email": creds.email,
            "phone": creds.phoneNumber,
            "password": hashedPassword,
            "zip": "",
            "country": "",
            "city":"",
            "address": "",
            "role": "Customer",
            "blocked": False
        })
        
        return {"status": "ok"}
    
    raise HTTPException(status_code=403, detail="User already exists")

@router.get('/check-login-status')
async def check_status(token= Depends(auth.access_token_required)):
    return {"status" : "ok"}