import type { OrderItemInfo } from "../../types"
import "../../styles/OrderElement.css"

interface OrderElementProps {
    items: OrderItemInfo[],
    orderNumber: string,
    totalPrice: number,
    status: string,
}

const OrderElement = ({ items, orderNumber, totalPrice, status }: OrderElementProps) => {
    return (
        <div className="order-element">
            <div className="label-header">
                <h3 className="label">Order {orderNumber}</h3>
                <h3 className={`status ${status}`}>{status}</h3>
            </div>
            <div className="ordered-items-list">
                {items?.map((item: OrderItemInfo, index: number) => (
                    <div className="item" key={index}>
                        <div className="top-layout">
                            <img src={item.imageLink} alt={item.itemName} />
                            <div className="layout">
                                <h3>{item.itemName}</h3>
                                <h4>${item.price}</h4>
                            </div>
                            <span className="quantity">× {item.quantity}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="order-footer">
                <span>Summary</span>
                <strong>${totalPrice}</strong>
            </div>
        </div>
    )
}

export default OrderElement;