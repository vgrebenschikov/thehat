import { observer } from "mobx-react";
import React from "react";
import DataStore from "store/DataStore";
import UIStore from "store/UIStore";
import { StoreContext } from "store/stores";
import MainApp from "./MainApp";
import NoGame from "./NoGame";
import TopBar from "./TopBar";
import { Route, Routes, useNavigate, useParams } from "react-router-dom";
import { Box, styled } from "@mui/material";

const uistore = new UIStore();
const store = new DataStore(uistore);

const FullScreen = styled(Box)({
    height: "100vh",
    width: "100vw",
    display: "flex",
    flexDirection: "column",
});

function GameRoute() {
    const { gameId } = useParams();
    if (!gameId) {
        return null;
    }
    return <MainApp gameId={gameId} datastore={store} />;
}

function NoGameRoute() {
    const navigate = useNavigate();
    return <NoGame navigate={navigate} />;
}

function App() {
    return (
        <StoreContext.Provider value={{ datastore: store, uistore }}>
            <FullScreen>
                <TopBar />
                {store.user &&
                    <Routes>
                        <Route path="/:gameId" element={<GameRoute />} />
                        <Route path="*" element={<NoGameRoute />} />
                    </Routes>
                }
            </FullScreen>
        </StoreContext.Provider>
    );
}

export default observer(App);
