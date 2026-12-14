from pydantic import BaseModel, EmailStr

class UserChangeInfoSchema(BaseModel):
    firstName: str
    lastName: str
    email: EmailStr
    phone: str
    zip: str
    country: str
    city:str
    address: str