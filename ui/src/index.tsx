import { createRoot } from "react-dom/client";
import "./styles/reset.scss";
import "./styles/index.scss";
import App from "./App";
import * as serviceWorker from "./serviceWorker";
import { BrowserRouter } from "react-router-dom";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { orange } from "@mui/material/colors";
import { GoogleOAuthProvider } from "@react-oauth/google";
import loginConfig from "loginConfig";

const theme = createTheme({
    palette: {
        primary: { main: "#43a047" },
        secondary: orange,
    },
});

const root = document.getElementById("root");
if (!root) {
    throw new Error("Root element is missing");
}

const app = (
    <ThemeProvider theme={theme}>
        <BrowserRouter>
            <App />
        </BrowserRouter>
    </ThemeProvider>
);

createRoot(root).render(
    loginConfig.googleClientId
        ? <GoogleOAuthProvider clientId={loginConfig.googleClientId}>{app}</GoogleOAuthProvider>
        : app
);

serviceWorker.unregister();
