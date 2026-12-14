from pydantic import BaseModel, EmailStr

class change_item_info_form(BaseModel):
    name: str
    description: str
    price: str
    imageLink: str
    type: str
    id: str

class delete_item_form(BaseModel):
    item_name: str
    
class create_item_form(BaseModel):
    name: str
    subtitle: str
    description: str
    image: str
    url: str
    price: float
    brand: str
    type: str



class change_status_form(BaseModel):
    order_id: str
    new_status: str
    
class delete_user_form(BaseModel):
    email: EmailStr