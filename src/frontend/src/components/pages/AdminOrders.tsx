import { useEffect, useState } from "react";
import { Search, ChevronDown, Check } from "lucide-react";
import "../../styles/AdminOrders.css"
import { useQuery } from "@tanstack/react-query";


type OrderStatus = "new" | "processing" | "shipped" | "delivered" | "cancelled";

type Order = {
    number: string;
    email: string;
    date: string;
    totalPrice: number;
    status: OrderStatus;
};

const STATUSES: { value: OrderStatus; label: string }[] = [
    { value: "processing", label: "Processing" },
    { value: "shipped", label: "Shipped" },
    { value: "delivered", label: "Delivered" },
    { value: "cancelled", label: "Cancelled" },
];

interface AdminOrdersProps {
    onUserIsNotLoggined: (returnTo: string) => void,
    onUserHasNoPermission: () => void,
}

const AdminOrders = ({ onUserIsNotLoggined, onUserHasNoPermission }: AdminOrdersProps) => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [query, setQuery] = useState("");
    const [openCode, setOpenCode] = useState<string | null>(null);

    const normalized = query.trim().toLowerCase();
    const filtered = orders.filter(o => o.number.includes(normalized));

    const { data } = useQuery({
        queryKey: ["orders"],
        queryFn: async () => {
            const response = await fetch("/admin/orders-list", {
                method: "GET",
                credentials: "include",
            })
            if (!response.ok) {
                switch (response.status) {
                    case 403:
                        onUserHasNoPermission();
                        break;
                    case 401:
                        onUserIsNotLoggined("/admin-panel/items");
                        break;
                }
            }
            return await response.json();
        }
    })

    useEffect(() => {
        if (data?.orders) {
            setOrders(data.orders);
        }
    }, [data])

    const changeStatus = async (code: string, status: OrderStatus) => {
        setOrders(prev => prev.map(o => o.number === code ? { ...o, status } : o));

        await fetch("/admin/change-order-status", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                order_id: code,
                new_status: status
            })
        });
    };

    const toggle = (code: string) => {
        setOpenCode(prev => prev === code ? null : code);
    };

    return <div className="admin-section">
        <div className="section-header">
            <h2 className="section-title">Orders</h2>
            <div className="search-box">
                <Search size={18} />
                <input
                    placeholder="Search by order number"
                    value={query}
                    onChange={e => setQuery(e.target.value)} />
            </div>
        </div>

        <div className="accordion">
            {filtered.map(order => {
                const isOpen = openCode === order.number;

                return <div key={order.number} className={`accordion-item ${isOpen ? "open" : ""}`}>
                    <button className="accordion-header" onClick={() => toggle(order.number)}>
                        <div className="order-main">
                            <span className="order-code">{order.number}</span>
                            <span className="muted">{order.email}</span>
                        </div>
                        <span className="muted order-date">{order.date}</span>
                        <span className="order-total">{order.totalPrice} €</span>
                        <span className={`badge status-${order.status}`}>{order.status}</span>
                        <ChevronDown size={20} className="chevron" />
                    </button>

                    <div className="accordion-body">
                        <div className="accordion-inner">
                            <p className="accordion-hint">Set new order status</p>
                            <div className="status-list">
                                {STATUSES.map(s =>
                                    <button
                                        key={s.value}
                                        className={`status-option status-${s.value} ${order.status === s.value ? "selected" : ""}`}
                                        onClick={() => changeStatus(order.number, s.value)}>
                                        {order.status === s.value && <Check size={16} />}
                                        <span>{s.label}</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            })}
            {filtered.length === 0 &&
                <div className="empty">Order with that number doesn't exists</div>
            }
        </div>
    </div>
}

export default AdminOrders;