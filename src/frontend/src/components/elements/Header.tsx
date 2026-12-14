import { useNavigate } from "react-router-dom";
import "../../styles/Header.css"
import { useState } from "react";

const Header = () => {
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState("");

    return <div className="header">
        <div className="layout">
            <h5
                onClick={() => {
                    setActiveTab("keyboard")
                    navigate("/keyboards");
                }}
                className={activeTab == "keyboard" ? "active" : ""}>
                Keyboards
            </h5>
        </div>
        <div className="layout">
            <h5
                onClick={() => {
                    setActiveTab("mice")
                    navigate("/mices");
                }}
                className={activeTab == "mice" ? "active" : ""}>
                Mice
            </h5>
        </div>
        <div className="layout">
            <h5
                onClick={() => {
                    setActiveTab("headset")
                    navigate("/headsets");
                }}
                className={activeTab == "headset" ? "active" : ""}>
                Headphones
            </h5>
        </div>
        <div className="layout">
            <h5
                onClick={() => {
                    setActiveTab("mat")
                    navigate("/mats");
                }}
                className={activeTab == "mat" ? "active" : ""}>
                Mats
            </h5>
        </div>
        <div className="layout">
            <h5
                onClick={() => {
                    setActiveTab("cart")
                    navigate("/cart");
                }}
                className={activeTab == "cart" ? "active" : ""}>
                Cart
            </h5>
        </div>
        <div className="layout">
            <h5
                onClick={() => {
                    setActiveTab("profile")
                    navigate("/profile/cabinet");
                }}
                className={activeTab == "profile" ? "active" : ""}>
                Profile
            </h5>
        </div>
    </div >
}

export default Header;