import "../../styles/CartItem.css"

interface CartItemProps {
    itemName: string,
    itemImageLink: string,
    price: number,
    quantity: number,
    onQuantityChanged: (itemName: string, quantity: number) => void,
}

const CartItem = ({ itemName, itemImageLink, price, quantity, onQuantityChanged }: CartItemProps) => {
    return <div className="cart-item">
        <img src={itemImageLink} alt="" />
        <h2>{itemName}</h2>
        <div className="quantity-layout">
            <button className="action" onClick={() => {
                onQuantityChanged(itemName, quantity - 1);
            }}>-</button>
            <span>{quantity}</span>
            <button className="action" onClick={() => {
                onQuantityChanged(itemName, quantity + 1);
            }}>+</button>
        </div>
        <h1 className="final-price">${price * quantity}</h1>
    </div>
}

export default CartItem;