import { Outlet } from "react-router-dom";
import Header from "../elements/Header";
import "../../styles/MainPage.css"

const MainPage = () => {
    return (<section className="main-page">
        <Header />
        <Outlet />
    </section>)
}

export default MainPage;