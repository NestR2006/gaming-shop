from pydantic import BaseModel, EmailStr

class login_form(BaseModel):
    email: EmailStr
    password: str

class registration_form(BaseModel):
    email: EmailStr
    password: str
    firstName: str
    lastName: str
    phoneNumber: str