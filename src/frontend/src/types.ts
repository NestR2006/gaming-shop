export interface ItemProps {
    name: string,
    subtitle: string,
    description: string,
    image: string,
    url: string,
    brand: string,
    price: string,
    type: string,
    _id: string | undefined,
}

export interface UserProfileInformation {
    firstName: string,
    lastName: string,
    email: string,
    phone: string,
    ZIP: string,
    Country: string,
    City: string,
    Address: string,
}

export interface CartItemProps {
    itemName: string,
    imageLink: string,
    price: number,
    quantity: number,
}

export interface OrderItemInfo{
    itemName: string,
    quantity: number,
    imageLink: string,
    price: number,
}

export interface OrderInfo{
    email: string,
    items: OrderItemInfo[],
    number: string,
    phone: string,
    status: string,
    totalPrice: number,
}