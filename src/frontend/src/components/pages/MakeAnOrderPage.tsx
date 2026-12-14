import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
    Mail, Phone, User, MapPin, Building2, Truck, Store,
    Smartphone, Wallet, CreditCard, Banknote, ChevronRight,
    ShieldCheck, ShoppingBag, CircleAlert,
} from "lucide-react";
import "../../styles/MakeAnOrderPage.css";
import type { CartItemProps, OrderItemInfo } from "../../types";
import OrderCartItem from "../elements/OrderCartItem";

interface MakeAnOrderPageProps {
    cartItems: CartItemProps[],
    onSuccess: () => void,
}

type DeliveryType = "address" | "pickup";

const DELIVERY_OPTIONS = [
    { value: "address" as DeliveryType, label: "Deliver To Address", hint: "Courier to your door", icon: Truck },
    { value: "pickup" as DeliveryType, label: "Pick Up In Store", hint: "Ready in 1-2 days", icon: Store },
];

const PAYMENT_METHODS = [
    { label: "Pay With Apple Pay", icon: Smartphone },
    { label: "Pay With Google Pay", icon: Wallet },
    { label: "Credit or Debit card", icon: CreditCard },
    { label: "PayPal", icon: Banknote },
];

const MakeAnOrderPage = ({ cartItems, onSuccess }: MakeAnOrderPageProps) => {
    const emailRef = useRef<HTMLInputElement>(null);
    const phoneRef = useRef<HTMLInputElement>(null);
    const firstNameRef = useRef<HTMLInputElement>(null);
    const lastNameRef = useRef<HTMLInputElement>(null);
    const addressRef = useRef<HTMLInputElement>(null);
    const cityRef = useRef<HTMLInputElement>(null);

    const [delivery, setDelivery] = useState<DeliveryType>("address");
    const [paying, setPaying] = useState(false);
    const [error, setError] = useState("");

    const price = cartItems.reduce((sum, item) => sum + item.price, 0);

    const { data } = useQuery({
        queryKey: ["personalInformation"],
        queryFn: async () => {
            const response = await fetch("/user/info", {
                credentials: "include"
            });

            if (response.ok) {
                const buf = await response.json();
                return buf.info;
            }
        }
    });

    const makeAnOrderHandler = async () => {
        if (paying) return;

        const orderItems: OrderItemInfo[] = cartItems.map(item => ({
            quantity: item.quantity,
            itemName: item.itemName,
            imageLink: item.imageLink,
            price: item.price,
        }));

        const body = {
            items: orderItems,
            totalPrice: price,
            phone: phoneRef.current?.value,
            email: emailRef.current?.value,
        };

        setPaying(true);
        setError("");

        try {
            const response = await fetch("/shop/make-order", {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(body),
            });

            if (response.ok) {
                onSuccess();
            } else {
                const buf = await response.json().catch(() => null);
                setError(typeof buf?.detail === "string" ? buf.detail : "Could not place the order. Please try again");
            }
        } catch {
            setError("Server is unavailable");
        } finally {
            setPaying(false);
        }
    };

    return <div className="make-an-order-page">
        <div className="payment-information-layout">
            <div className="input-group" id="contact-and-address">
                <div className="title">
                    <span className="step">1</span>
                    <div className="title-text">
                        <h2>Contact & Address</h2>
                        <p>Please fill in your information fully in English characters to ensure your order gets to you smoothly.
                            For security reasons, we are unable to deliver to a PO box.</p>
                    </div>
                </div>

                <div className="fields" key={data ? "loaded" : "loading"}>
                    <label className="order-field">
                        <Mail size={18} />
                        <input type="email" placeholder="Email" defaultValue={data?.email ?? ""} ref={emailRef} />
                    </label>

                    <label className="order-field">
                        <Phone size={18} />
                        <span className="phone-prefix">+1</span>
                        <input type="tel" placeholder="Phone" defaultValue={data?.phone ?? ""} ref={phoneRef} />
                    </label>

                    <div className="field-row">
                        <label className="order-field">
                            <User size={18} />
                            <input type="text" placeholder="First Name" defaultValue={data?.firstName ?? ""} ref={firstNameRef} />
                        </label>
                        <label className="order-field">
                            <User size={18} />
                            <input type="text" placeholder="Last Name" defaultValue={data?.lastName ?? ""} ref={lastNameRef} />
                        </label>
                    </div>

                    {delivery === "address" &&
                        <>
                            <label className="order-field">
                                <MapPin size={18} />
                                <input type="text" placeholder="Address Line 1*" defaultValue={data?.address ?? ""} ref={addressRef} />
                            </label>
                            <label className="order-field">
                                <Building2 size={18} />
                                <input type="text" placeholder="Town/City*" defaultValue={data?.city ?? ""} ref={cityRef} />
                            </label>
                        </>
                    }
                </div>
            </div>

            <div className="input-group" id="delivery">
                <div className="title">
                    <span className="step">2</span>
                    <div className="title-text">
                        <h2>Delivery</h2>
                        <p>Your order will be delivered via your selected delivery type.</p>
                    </div>
                </div>

                <div className="delivery-type-layout">
                    {DELIVERY_OPTIONS.map(({ value, label, hint, icon: Icon }) =>
                        <button
                            key={value}
                            type="button"
                            className={`delivery-option ${delivery === value ? "selected" : ""}`}
                            onClick={() => setDelivery(value)}>
                            <Icon size={22} />
                            <span className="option-label">{label}</span>
                            <span className="option-hint">{hint}</span>
                        </button>
                    )}
                </div>
            </div>

            <div className="input-group">
                <div className="title">
                    <span className="step">3</span>
                    <div className="title-text">
                        <h2>Payment</h2>
                        <p>Your payment information is encrypted to provide bank-level security.</p>
                    </div>
                </div>

                {error &&
                    <div className="order-error">
                        <CircleAlert size={18} />
                        <span>{error}</span>
                    </div>
                }

                <div className="payment-methods">
                    {PAYMENT_METHODS.map(({ label, icon: Icon }) =>
                        <button
                            key={label}
                            type="button"
                            className="payment-method"
                            disabled={paying}
                            onClick={makeAnOrderHandler}>
                            <span className="method-icon"><Icon size={20} /></span>
                            <span className="method-label">{label}</span>
                            <ChevronRight size={20} className="method-arrow" />
                        </button>
                    )}
                </div>
            </div>
        </div>

        <aside className="cart-items-list">
            <h2>
                <ShoppingBag size={22} />
                <span>{`Your Cart (${cartItems.length})`}</span>
            </h2>

            <div className="cart-container">
                {cartItems.length === 0 && <p className="empty-cart">Your cart is empty</p>}
                {cartItems.map((item: CartItemProps) =>
                    <OrderCartItem
                        key={item.itemName}
                        imageLink={item.imageLink}
                        itemName={item.itemName}
                        price={item.price}
                        quantity={item.quantity} />
                )}
            </div>

            <div className="summary-block">
                <div className="subtotal-layout">
                    <span className="label">
                        Subtotal
                        <small>Excludes local taxes</small>
                    </span>
                    <span className="amount">{`$${price.toFixed(2)}`}</span>
                </div>
                <div className="secure-note">
                    <ShieldCheck size={16} />
                    <span>Secure checkout</span>
                </div>
            </div>
        </aside>
    </div>
}

export default MakeAnOrderPage;