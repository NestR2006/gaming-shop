import "../../styles/ItemCard.css"
import { useState } from "react"

interface ItemElementProps {
    title: string,
    subTitle: string,
    imageLink: string,
    brand: string,
    itemURL: string,
    itemID: string,
    price: string,
    onAddToCart: (ItemID: string) => void,
}

const ItemElement = ({ title, subTitle, imageLink, brand, itemURL, itemID, onAddToCart }: ItemElementProps) => {
    const [showAddToCart, setShowingState] = useState(false);

    let brandIcon = "";

    itemURL = itemURL;
    switch (brand) {
        case "Logitech": brandIcon = "https://img.icons8.com/?size=100&id=ZMysyD3zc1R2&format=png&color=000000"; break;
        case "Razer": brandIcon = "https://assets2.razerzone.com/images/phoenix/razer-ths-logo.svg"; break;
        case "HyperX": brandIcon = "https://row.hyperx.com/cdn/shop/files/Contact_Support_Logo_-_HyperX_Products_370x.webp?v=1772444704"; break;
        case "Corsair": brandIcon = "https://cwsmgmt.corsair.com/press/CORSAIRLogo2020_stack_W.png"
    }

    return <div className={`card ` + (showAddToCart ? "hide" : "")}
        onMouseEnter={() => setShowingState(true)}
        onMouseLeave={() => setShowingState(false)}
        style={{
            "--pop-out-button-bgcolor": (brand == "HyperX") ? "black" : "white",
            "--pop-out-button-color": (brand == "HyperX") ? "white" : "black",
            "--box-shadow-color": (brand == "HyperX") ? "white" : "transparent",
        } as React.CSSProperties}
    >
        <h2 className="title">{title}</h2>
        <h3 className="sub-title">{subTitle}</h3>
        <img src={brandIcon} alt="brand-icon" className="brand" />
        {/* <h6 className="where-to-get">{itemURL}</h6> */}
        <img className="image-holder" src={imageLink} />
        <button className={`add-to-cart ` + (showAddToCart ? "active" : "")}
            onClick={() => onAddToCart(itemID)}>Add to cart</button>
    </div>
}

export default ItemElement;