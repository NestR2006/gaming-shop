import { useEffect, useState } from "react";
import { Search, ShieldCheck, UserRound, Ban, RotateCcw } from "lucide-react";
import "../../styles/AdminUsers.css";
import { useQuery } from "@tanstack/react-query";

type User = {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    role: "admin" | "user";
    blocked: boolean;
};

interface AdminUsersProps {
    onUserIsNotLoggined: (returnTo: string) => void,
    onUserHasNoPermission: () => void,
}

const AdminUsers = ({ onUserIsNotLoggined, onUserHasNoPermission }: AdminUsersProps) => {
    const [users, setUsers] = useState<User[]>([]);
    const [query, setQuery] = useState("");

    const { data, isLoading, isError } = useQuery({
        queryKey: ["users"],
        queryFn: async (): Promise<{ users: User[] }> => {
            const response = await fetch("/admin/users-list", {
                method: "GET",
                credentials: "include",
            });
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
            return response.json();
        },
    });

    useEffect(() => {
        console.log(data);
        setUsers(Array.isArray(data?.users) ? data.users : []);
    }, [data]);

    const normalized = query.trim().toLowerCase();
    const filtered = users.filter(u =>
        (u.firstName ?? "").toLowerCase().includes(normalized) ||
        (u.lastName ?? "").toLowerCase().includes(normalized) ||
        (u.email ?? "").toLowerCase().includes(normalized)
    );

    const toggleBlock = async (email: string) => {
        const response = await fetch("/admin/block-user", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ email: email })
        })

        if (response.ok) {
            setUsers(prev => prev.map(u => u.email === email ? { ...u, blocked: !u.blocked } : u));
        }
        return;
    };

    return <div className="admin-section">
        <div className="section-header">
            <h2 className="section-title">Customers</h2>
            <div className="search-box">
                <Search size={18} />
                <input
                    placeholder="Search by firstname"
                    value={query}
                    onChange={e => setQuery(e.target.value)} />
            </div>
        </div>

        <div className="table-wrapper">
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th className="actions-col">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {filtered.map(user =>
                        <tr key={user.id}>
                            <td className="strong">{`${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()}</td>
                            <td className="muted">{user.email}</td>
                            <td>
                                <span className="role">
                                    {user.role === "admin" ? <ShieldCheck size={16} /> : <UserRound size={16} />}
                                    {user.role === "admin" ? "Admin" : "Customer"}
                                </span>
                            </td>
                            <td>
                                <span className={`badge ${user.blocked ? "status-cancelled" : "status-delivered"}`}>
                                    {user.blocked ? "Blocked" : "Active"}
                                </span>
                            </td>
                            <td className="actions-col">
                                <button
                                    className={`icon-btn ${user.blocked ? "" : "danger"}`}
                                    title={user.blocked ? "Unblock" : "Block"}
                                    onClick={() => toggleBlock(user.email)}>
                                    {user.blocked ? <RotateCcw size={16} /> : <Ban size={16} />}
                                </button>
                            </td>
                        </tr>
                    )}
                    {filtered.length === 0 &&
                        <tr>
                            <td colSpan={5} className="empty">
                                {isLoading ? "Loading..." : isError ? "Failed to load users" : "User wasn't found"}
                            </td>
                        </tr>
                    }
                </tbody>
            </table>
        </div>
    </div>;
};

export default AdminUsers;