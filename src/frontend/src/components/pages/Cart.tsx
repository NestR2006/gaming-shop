import { useState } from "react"
import CartItem from "../elements/CartItem"
import type { CartItemProps } from "../../types"
import "../../styles/Cart.css"

interface CartProps {
    cart: CartItemProps[],
    onMakeAnOrder: (cart: CartItemProps[]) => void,
}

const Cart = ({ cart, onMakeAnOrder }: CartProps) => {

    const [itemsCart, setCart] = useState<CartItemProps[]>(() =>
        cart.map((item) => ({ ...item, quantity: item.quantity ?? 1 }))
    );

    const itemChangedQuantityHandler = (itemName: string, quantity: number) => {
        if (quantity == 0) {
            setCart((prev) =>
                prev.filter((item) => item.itemName != itemName)
            )
        }
        setCart((prev) =>
            prev.map((item) =>
                item.itemName === itemName ? { ...item, quantity } : item
            )
        );
    };

    const finalPrice = itemsCart.reduce(
        (sum, item) => sum + item.price * (item.quantity ?? 1),
        0
    );



    return (
        <section className="cart">
            <div className="cart-items-container">
                {itemsCart.map((item) => (
                    <CartItem
                        key={item.itemName}
                        itemName={item.itemName}
                        itemImageLink={item.imageLink}
                        price={item.price}
                        quantity={item.quantity ?? 1}
                        onQuantityChanged={itemChangedQuantityHandler}
                    />
                ))}
            </div>
            <div className="final-price-block">
                <h1>Total price: ${finalPrice.toFixed(2)}</h1>
                <button id="checkout" onClick={() => onMakeAnOrder(itemsCart)}>Checkout</button>
            </div>
        </section>
    )
}

export default Cart