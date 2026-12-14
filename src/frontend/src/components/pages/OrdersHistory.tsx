import { useQuery } from "@tanstack/react-query";
import OrderElement from "../elements/OrderElement";
import type { OrderInfo } from "../../types";
import "../../styles/OrdersHistory.css"

const OrdersHistory = () => {
    const { data } = useQuery(
        {
            queryKey: ["orders"],
            queryFn: async () => {
                const response = await fetch("/user/orders", {
                    method: "GET",
                    credentials: "include",
                })

                console.log(response);

                const buf = await response.json();
                return buf.orders;
            }
        }
    )

    console.log(data);

    return <div className="orders-history-container">
        {data?.map((order: OrderInfo) => {
            return <OrderElement items={order.items} orderNumber={order.number} totalPrice={order.totalPrice} status={order.status} />
        })}
    </div>
}

export default OrdersHistory;