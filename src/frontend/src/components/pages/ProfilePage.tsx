import { NavLink, Outlet } from "react-router-dom";
import { UserRound, ShoppingBag } from "lucide-react";
import "../../styles/ProfilePage.css";

const tabs = [
    { to: "/profile/cabinet", label: "Cabinet", icon: UserRound },
    { to: "/profile/orders", label: "Orders", icon: ShoppingBag },
];

const ProfilePage = () => {
    return <section className="profile-page">
        <nav className="side-bar">
            {tabs.map(({ to, label, icon: Icon }) =>
                <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) => `tab ${isActive ? "active" : ""}`}>
                    <Icon size={20} />
                    <span>{label}</span>
                </NavLink>
            )}
        </nav>
        <Outlet />
    </section>
}

export default ProfilePage;