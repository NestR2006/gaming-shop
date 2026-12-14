import { useQuery } from "@tanstack/react-query";
import type { UserProfileInformation } from "../../types";
import { useLocation } from "react-router-dom";
import "../../styles/Cabinet.css"
import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";


interface CabinetProps {
    onUserIsNotLoggined: (returnTo: string) => void,
}

const Cabinet = ({ onUserIsNotLoggined }: CabinetProps) => {
    const [changeUserInfo, setInfoTypeToChange] = useState("");
    // personal info
    const firstNameRef = useRef<HTMLInputElement>(null);
    const lastNameRef = useRef<HTMLInputElement>(null);
    const emailRef = useRef<HTMLInputElement>(null);
    const phoneNumberRef = useRef<HTMLInputElement>(null);

    // shipping info
    const ZIPRef = useRef<HTMLInputElement>(null);
    const CountryRef = useRef<HTMLInputElement>(null);
    const CityRef = useRef<HTMLInputElement>(null);
    const AddressRef = useRef<HTMLInputElement>(null);

    const queryClient = useQueryClient();

    const { data, isError } = useQuery({
        queryKey: ["profileInfo"],
        queryFn: async () => {
            const response = await fetch("/user/info", {
                method: "GET",
                credentials: "include",
                cache: "no-store",
            });
            if (!response.ok) {
                throw new Error("User is not logged in or request failed");
            }
            else {
                const data = await response.json();
                return data.info;
            }
        },
        retry: false,
    })

    const location = useLocation();

    useEffect(() => {
        if (isError) {
            onUserIsNotLoggined(location.pathname);
        }
    }, [isError]);

    const userInfo: UserProfileInformation = {
        firstName: data?.firstName,
        lastName: data?.lastName,
        email: data?.email,
        phone: data?.phone,
        ZIP: data?.zip,
        Country: data?.country,
        City: data?.city,
        Address: data?.address,
    }

    const changeUserInformationHandler = async () => {
        const body = {
            firstName: firstNameRef.current?.value ? firstNameRef.current?.value : userInfo.firstName,
            lastName: lastNameRef.current?.value ? lastNameRef.current?.value : userInfo.lastName,
            email: emailRef.current?.value ? emailRef.current?.value : userInfo.email,
            phone: phoneNumberRef.current?.value ? phoneNumberRef.current?.value : userInfo.phone,
            zip: ZIPRef.current?.value ? ZIPRef.current?.value : userInfo.ZIP,
            country: CountryRef.current?.value ? CountryRef.current?.value : userInfo.Country,
            city: CityRef.current?.value ? CityRef.current?.value : userInfo.City,
            address: AddressRef.current?.value ? AddressRef.current?.value : userInfo.Address,
        }

        await fetch("/user/change-info", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify(body)
        });
        queryClient.invalidateQueries({ queryKey: ["profileInfo"] })
    }

    const fullName = [userInfo.firstName, userInfo.lastName].filter(Boolean).join(" ");

    return <div className="private-information">
        <h1 className="page-title">Personal cabinet</h1>
        <h3 className="welcome-text">{`Welcome back${fullName ? `, ${fullName}` : ""}!`}</h3>

        <div className="sub-layout">
            <div className="information-container">
                <h2 className="card-title">Personal Details</h2>
                {changeUserInfo == "personal-info" ?
                    <>
                        <label className="field">
                            <span>First name</span>
                            <input type="text" placeholder={userInfo.firstName} ref={firstNameRef} />
                        </label>
                        <label className="field">
                            <span>Last name</span>
                            <input type="text" placeholder={userInfo.lastName} ref={lastNameRef} />
                        </label>
                        <label className="field">
                            <span>Email</span>
                            <input type="email" placeholder={userInfo.email} ref={emailRef} />
                        </label>
                        <label className="field">
                            <span>Phone number</span>
                            <input type="tel" placeholder={userInfo.phone} ref={phoneNumberRef} />
                        </label>
                        <div className="actions">
                            <button className="change-details secondary" onClick={() => setInfoTypeToChange("")}>Cancel</button>
                            <button className="change-details primary" onClick={() => { setInfoTypeToChange(""); changeUserInformationHandler(); }}>Save changes</button>
                        </div>
                    </> :
                    <>
                        <div className="info-row">
                            <span className="info-label">First name</span>
                            <span className="info-value">{userInfo.firstName}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Last name</span>
                            <span className="info-value">{userInfo.lastName}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Email</span>
                            <span className="info-value">{userInfo.email}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Phone number</span>
                            <span className="info-value">{userInfo.phone}</span>
                        </div>
                        <div className="actions">
                            <button className="change-details" onClick={() => setInfoTypeToChange("personal-info")}>Change information</button>
                        </div>
                    </>}
            </div>

            <div className="information-container">
                <h2 className="card-title">Shipping Details</h2>
                {changeUserInfo == "delivery-info" ?
                    <>
                        <label className="field">
                            <span>ZIP</span>
                            <input type="text" placeholder={userInfo.ZIP ? userInfo.ZIP : "ZIP"} ref={ZIPRef} />
                        </label>
                        <label className="field">
                            <span>Country</span>
                            <input type="text" placeholder={userInfo.Country ? userInfo.Country : "Country"} ref={CountryRef} />
                        </label>
                        <label className="field">
                            <span>City</span>
                            <input type="text" placeholder={userInfo.City ? userInfo.City : "City"} ref={CityRef} />
                        </label>
                        <label className="field">
                            <span>Address</span>
                            <input type="text" placeholder={userInfo.Address ? userInfo.Address : "Address"} ref={AddressRef} />
                        </label>
                        <div className="actions">
                            <button className="change-details secondary" onClick={() => setInfoTypeToChange("")}>Cancel</button>
                            <button className="change-details primary" onClick={() => { setInfoTypeToChange(""); changeUserInformationHandler(); }}>Save changes</button>
                        </div>
                    </> :
                    <>
                        <div className="info-row">
                            <span className="info-label">ZIP</span>
                            <span className="info-value">{userInfo.ZIP ? userInfo.ZIP : "N/A"}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Country</span>
                            <span className="info-value">{userInfo.Country ? userInfo.Country : "N/A"}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">City</span>
                            <span className="info-value">{userInfo.City ? userInfo.City : "N/A"}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Address</span>
                            <span className="info-value">{userInfo.Address ? userInfo.Address : "N/A"}</span>
                        </div>
                        <div className="actions">
                            <button className="change-details" onClick={() => setInfoTypeToChange("delivery-info")}>Change information</button>
                        </div>
                    </>}
            </div>
        </div>
    </div>
}

export default Cabinet;