import { NavLink, Outlet } from "react-router-dom";
import { Package, Users, ClipboardList } from "lucide-react";
import "../../styles/AdminPanel.css";
import { useQuery } from "@tanstack/react-query";

const tabs = [
    { to: "/admin-panel/items", label: "Items", icon: Package },
    { to: "/admin-panel/users", label: "Users", icon: Users },
    { to: "/admin-panel/orders", label: "Orders", icon: ClipboardList },
];

interface AdminPageProps {
    onUserIsNotLoggined: (returnTo: string) => void,
}

const AdminPage = ({ onUserIsNotLoggined }: AdminPageProps) => {

    useQuery({
        queryKey: ["Validation"],
        queryFn: async () => {
            const response = await fetch("/auth/check-login-status", {
                method: "GET",
                credentials: "include",
            })
            if (!response.ok) {
                onUserIsNotLoggined("/admin-panel")
            }
        }
    })

    return <section className="admin-panel">
        <aside className="pages-container">
            <h1 className="panel-title">Admin Panel</h1>
            {tabs.map(({ to, label, icon: Icon }) =>
                <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) => `page ${isActive ? "active" : ""}`}>
                    <Icon size={20} />
                    <span>{label}</span>
                </NavLink>
            )}
        </aside>
        <div className="panel-content">
            <Outlet />
        </div>
    </section>
}

export default AdminPage;