import "../../styles/OrderCartItem.css"

interface OrderCartItemProps {
    imageLink: string,
    itemName: string,
    price: number,
    quantity: number,
}

const OrderCartItem = ({ imageLink, itemName, price, quantity }: OrderCartItemProps) => {
    return <div className="order-cart-item">
        <img src={imageLink} alt="" />
        <div className="item-info-layout">
            <h3 className="label">{itemName}</h3>
            <div className="price-and-quantity-layout">
                <span>{`Qty ${quantity}`}</span>
                <span>{`$${price * quantity}`}</span>
            </div>
        </div>
    </div>
}

export default OrderCartItem;