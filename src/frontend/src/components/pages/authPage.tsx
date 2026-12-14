import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Mail, Lock, User, Phone, Eye, EyeOff, CircleAlert, CircleCheck, Loader2 } from "lucide-react";
import "../../styles/AuthPage.css";

type Message = { kind: "error" | "success"; text: string } | null;

const extractDetail = async (response: Response, fallback: string) => {
    try {
        const body = await response.json();
        return typeof body.detail === "string" ? body.detail : fallback;
    } catch {
        return fallback;
    }
};

const AuthPage = () => {
    const [authMethod, setMethod] = useState(1);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<Message>(null);

    const location = useLocation();
    const navigate = useNavigate();

    const emailRef = useRef<HTMLInputElement>(null);
    const firstPasswordRef = useRef<HTMLInputElement>(null);
    const secondPasswordRef = useRef<HTMLInputElement>(null);
    const firstNameRef = useRef<HTMLInputElement>(null);
    const lastNameRef = useRef<HTMLInputElement>(null);
    const phoneNumberRef = useRef<HTMLInputElement>(null);

    const switchMethod = (method: number) => {
        setMessage(null);
        setShowPassword(false);
        setMethod(method);
    };

    const registrationHandler = async (e: React.FormEvent) => {
        e.preventDefault();

        const firstPassword = firstPasswordRef.current?.value;
        const secondPassword = secondPasswordRef.current?.value;

        if (firstPassword !== secondPassword) {
            setMessage({ kind: "error", text: "Passwords must be the same" });
            return;
        }

        const buf = {
            email: emailRef.current?.value,
            password: firstPassword,
            firstName: firstNameRef.current?.value,
            lastName: lastNameRef.current?.value,
            phoneNumber: phoneNumberRef.current?.value,
        };

        setLoading(true);
        setMessage(null);

        try {
            const response = await fetch("/auth/registration", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(buf),
            });

            if (response.ok) {
                setShowPassword(false);
                setMethod(1);
                setMessage({ kind: "success", text: "Account created. You can log in now" });
            } else {
                setMessage({ kind: "error", text: await extractDetail(response, "Registration failed") });
            }
        } catch {
            setMessage({ kind: "error", text: "Server is unavailable" });
        } finally {
            setLoading(false);
        }
    };

    const loginHandler = async (e: React.FormEvent) => {
        e.preventDefault();

        const buf = {
            email: emailRef.current?.value,
            password: firstPasswordRef.current?.value,
        };

        setLoading(true);
        setMessage(null);

        try {
            const response = await fetch("/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(buf),
            });

            if (response.ok) {
                const params = new URLSearchParams(location.search);
                const returnTo = params.get("returnTo") || "/profile";
                navigate(returnTo);
            } else {
                setMessage({ kind: "error", text: await extractDetail(response, "Login failed") });
            }
        } catch {
            setMessage({ kind: "error", text: "Server is unavailable" });
        } finally {
            setLoading(false);
        }
    };

    const passwordToggle = (
        <button
            type="button"
            className="toggle-password"
            onClick={() => setShowPassword(prev => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}>
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
    );

    const messageBlock = message && (
        <div className={`form-message ${message.kind}`}>
            {message.kind === "error" ? <CircleAlert size={18} /> : <CircleCheck size={18} />}
            <span>{message.text}</span>
        </div>
    );

    const submitContent = (label: string) => loading
        ? <Loader2 size={18} className="spin" />
        : <span>{label}</span>;

    return (
        <section className="auth-page">
            {authMethod === 1 ?
                <div className="form-layout">
                    <h2 className="title">Welcome back</h2>
                    <p className="subtitle">Log in to continue shopping</p>

                    <form onSubmit={loginHandler} className="auth-form">
                        {messageBlock}

                        <label className="input-field">
                            <Mail size={18} />
                            <input type="email" placeholder="Email" ref={emailRef} autoComplete="email" />
                        </label>

                        <label className="input-field">
                            <Lock size={18} />
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Password"
                                ref={firstPasswordRef}
                                autoComplete="current-password" />
                            {passwordToggle}
                        </label>

                        <button className="submit" disabled={loading}>
                            {submitContent("Login")}
                        </button>

                        <div className="layout">
                            <p>Don't have an account?</p>
                            <button type="button" className="link" onClick={() => switchMethod(2)}>Create one</button>
                        </div>
                    </form>
                </div>
                :
                <div className="form-layout wide">
                    <h2 className="title">Create account</h2>
                    <p className="subtitle">It only takes a minute</p>

                    <form onSubmit={registrationHandler} className="auth-form">
                        {messageBlock}

                        <div className="sub-layout">
                            <h4>Personal information</h4>
                            <div className="row">
                                <label className="input-field">
                                    <User size={18} />
                                    <input type="text" placeholder="First name" ref={firstNameRef} autoComplete="given-name" />
                                </label>
                                <label className="input-field">
                                    <User size={18} />
                                    <input type="text" placeholder="Last name" ref={lastNameRef} autoComplete="family-name" />
                                </label>
                            </div>
                            <label className="input-field">
                                <Phone size={18} />
                                <input type="tel" placeholder="Phone number" ref={phoneNumberRef} autoComplete="tel" />
                            </label>
                        </div>

                        <div className="sub-layout">
                            <h4>Authentication information</h4>
                            <label className="input-field">
                                <Mail size={18} />
                                <input type="email" placeholder="Email" ref={emailRef} autoComplete="email" />
                            </label>
                            <label className="input-field">
                                <Lock size={18} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Password"
                                    ref={firstPasswordRef}
                                    autoComplete="new-password" />
                                {passwordToggle}
                            </label>
                            <label className="input-field">
                                <Lock size={18} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Repeat password"
                                    ref={secondPasswordRef}
                                    autoComplete="new-password" />
                            </label>
                        </div>

                        <button className="submit" disabled={loading}>
                            {submitContent("Create an account")}
                        </button>

                        <div className="layout">
                            <p>Have an account?</p>
                            <button type="button" className="link" onClick={() => switchMethod(1)}>Log in</button>
                        </div>
                    </form>
                </div>
            }
        </section>
    );
};

export default AuthPage;