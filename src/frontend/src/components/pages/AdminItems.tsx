import { useState, useEffect, useRef, useLayoutEffect, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Download, Trash2, X, Save, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import type { ItemProps } from "../../types";
import "../../styles/AdminItems.css"

const ROW_HEIGHT = 53;
const HEAD_HEIGHT = 48;
const PAGINATION_HEIGHT = 64;
const BOTTOM_GAP = 24;
const MIN_ROWS = 3;

const emptyItem = { name: "", description: "", brand: "", price: "0", image: "", type: "", subtitle: "", url: "", _id: "" };

interface AdminItemsProps {
    onUserIsNotLoggined: (returnTo: string) => void,
    onUserHasNoPermission: () => void,
}

const AdminItems = ({ onUserIsNotLoggined, onUserHasNoPermission }: AdminItemsProps) => {
    const [items, setItems] = useState<ItemProps[]>([]);
    const [editing, setEditing] = useState<ItemProps | null>(null);
    const [parsing, setParsing] = useState(false);
    const [message, setMessage] = useState("");
    const [isNew, setBooleanState] = useState(false);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const wrapperRef = useRef<HTMLDivElement>(null);

    let BRANDS: string[] = [];
    let TYPES: string[] = [];

    const queryClient = useQueryClient();

    const calcPageSize = useCallback(() => {
        const wrapper = wrapperRef.current;
        if (!wrapper) return;

        const top = wrapper.getBoundingClientRect().top + window.scrollY;
        const available = window.innerHeight - top - HEAD_HEIGHT - PAGINATION_HEIGHT - BOTTOM_GAP;

        setPageSize(Math.max(MIN_ROWS, Math.floor(available / ROW_HEIGHT)));
    }, []);

    useLayoutEffect(() => {
        calcPageSize();
        window.addEventListener("resize", calcPageSize);
        return () => window.removeEventListener("resize", calcPageSize);
    }, [calcPageSize]);

    useLayoutEffect(() => {
        calcPageSize();
    }, [message, calcPageSize]);

    const openCreate = () => {
        setBooleanState(true)
        setEditing({ ...emptyItem });
    };

    const openEdit = (item: ItemProps) => {
        setBooleanState(false);
        setEditing({ ...item });
    };

    const closeModal = () => setEditing(null);

    const { data } = useQuery({
        queryKey: ["items", "every"],
        queryFn: async () => {
            const response = await fetch(`/admin/items-list`, {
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
            return await response.json();
        }
    })

    useEffect(() => {
        if (data?.items) setItems(data.items);
    }, [data]);

    items.forEach((item) => {
        if (!BRANDS.includes(item.brand)) {
            BRANDS.push(item.brand)
        }
        if (!TYPES.includes(item.type)) {
            TYPES.push(item.type);
        }
    })

    const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
    const currentPage = Math.min(page, totalPages);
    const pagedItems = items.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    const updateField = <K extends keyof ItemProps>(key: K, value: ItemProps[K]) => {
        if (editing) setEditing({ ...editing, [key]: value });
    };

    const saveItem = async () => {
        if (!editing || !editing.name.trim()) return;

        if (isNew) {
            const body = {
                name: editing.name,
                subtitle: editing.subtitle,
                description: editing.description,
                image: editing.image,
                url: editing.url,
                price: editing.price,
                brand: editing.brand,
                type: editing.type,
            }

            const response = await fetch("/admin/add-new-item", {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body)
            })

            if (response.ok) {
                queryClient.invalidateQueries({ queryKey: ["items", "every"] })
            }

        } else {
            const body = {
                name: editing.name,
                description: editing.description,
                price: editing.price,
                imageLink: editing.image,
                type: editing.type,
                id: editing._id,
            }

            const response = await fetch(`/admin/change-item-info`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body),
            })

            if (response.ok) {
                queryClient.invalidateQueries({ queryKey: ["items", "every"] });
            }
            else {
                console.log(await response.text());
            }
        }
        closeModal();
    };

    const deleteItem = async (itemName: string) => {
        const response = await fetch("/admin/delete-item", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ item_name: itemName })
        })

        if (response.ok) {
            queryClient.invalidateQueries({ queryKey: ["items", "every"] })
        }
    };

    const parseItems = async () => {
        setParsing(true);
        setMessage("");
        try {
            const response = await fetch("/admin/parse-items",
                {
                    method: "POST",
                    credentials: "include",
                });
            if (!response.ok) throw new Error();
            queryClient.invalidateQueries({ queryKey: ["items", "every"] })
        } catch {
            setMessage("Something gone wrong.");
        } finally {
            setParsing(false);
        }
    };

    return <div className="admin-section">
        <div className="section-header">
            <h2 className="section-title">Items</h2>
            <div className="toolbar">
                <button className="btn secondary" onClick={parseItems} disabled={parsing}>
                    {parsing ? <Loader2 size={18} className="spin" /> : <Download size={18} />}
                    <span>Parse items</span>
                </button>
                <button className="btn primary" onClick={openCreate}>
                    <Plus size={18} />
                    <span>Add item</span>
                </button>
            </div>
        </div>

        {message && <div className="notice">{message}</div>}

        <div className="table-wrapper" ref={wrapperRef}>
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Desription</th>
                        <th>Brand</th>
                        <th>Price</th>
                        <th className="actions-col">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {pagedItems.map((item: ItemProps) => {
                        return <tr key={item._id}>
                            <td className="strong">{item.name}</td>
                            <td className="muted">{item.description}</td>
                            <td>{item.brand}</td>
                            <td>{item.price} €</td>
                            <td className="actions-col">
                                <button className="icon-btn" title="Change" onClick={() => openEdit(item)}>
                                    <Pencil size={16} />
                                </button>
                                <button className="icon-btn danger" title="Delete" onClick={() => deleteItem(item.name)}>
                                    <Trash2 size={16} />
                                </button>
                            </td>
                        </tr>
                    }
                    )}
                    {items.length === 0 &&
                        <tr>
                            <td colSpan={5} className="empty">There are no products yet. Add the first one or start parsing.</td>
                        </tr>
                    }
                </tbody>
            </table>
        </div>

        <div className="pagination">
            <span className="pagination-info">
                {items.length === 0
                    ? "0"
                    : `${(currentPage - 1) * pageSize + 1}–${Math.min(currentPage * pageSize, items.length)}`}
                {" "}of {items.length}
            </span>
            <div className="pagination-controls">
                <button
                    className="icon-btn"
                    onClick={() => setPage(currentPage - 1)}
                    disabled={currentPage === 1}>
                    <ChevronLeft size={18} />
                </button>
                <span>{currentPage} / {totalPages}</span>
                <button
                    className="icon-btn"
                    onClick={() => setPage(currentPage + 1)}
                    disabled={currentPage === totalPages}>
                    <ChevronRight size={18} />
                </button>
            </div>
        </div>

        {editing &&
            <div className="modal-overlay" onClick={closeModal}>
                <div className="modal" onClick={e => e.stopPropagation()}>
                    <div className="modal-header">
                        <h3>{isNew ? "New item" : "Edited item"}</h3>
                        <button className="icon-btn" onClick={closeModal}>
                            <X size={18} />
                        </button>
                    </div>

                    <label className="field">
                        <span>Name</span>
                        <input
                            value={editing.name}
                            onChange={e => updateField("name", e.target.value)} />
                    </label>

                    <label className="field">
                        <span>Description</span>
                        <input
                            value={editing.description}
                            onChange={e => updateField("description", e.target.value)} />
                    </label>

                    <div className="field-row">
                        <label className="field">
                            <span>Brand</span>
                            <select
                                value={editing.brand}
                                onChange={e => updateField("brand", e.target.value)}>
                                {BRANDS.map(brand => <option key={brand} value={brand}>{brand}</option>)}
                            </select>
                        </label>

                        <label className="field">
                            <span>Type</span>
                            <select
                                value={editing.type}
                                onChange={e => updateField("type", e.target.value)}>
                                {TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                            </select>
                        </label>
                    </div>

                    <label className="field">
                        <span>Price, €</span>
                        <input
                            type="number"
                            min={0}
                            value={editing.price}
                            onChange={e => updateField("price", e.target.value)} />
                    </label>

                    <div className="modal-footer">
                        <button className="btn secondary" onClick={closeModal}>Cancel</button>
                        <button className="btn primary" onClick={saveItem}>
                            <Save size={18} />
                            <span>Save</span>
                        </button>
                    </div>
                </div>
            </div>
        }
    </div>
}

export default AdminItems;