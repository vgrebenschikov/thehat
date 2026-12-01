import {
    AppBar,
    Avatar,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    IconButton,
    styled,
    Toolbar,
    Typography,
} from "@mui/material";
import { observer } from "mobx-react";
import React, { useRef } from "react";
import { useGoogleLogin } from "@react-oauth/google";
import { useStores } from "./store/stores";
import loginConfig from "loginConfig";

const MenuIconButton = styled(IconButton)(({ theme }) => ({
    marginRight: theme.spacing(2),
}));

const BarTitle = styled(Typography)({
    flexGrow: 1,
});

const HiddenUrl = styled("input")({
    position: "absolute",
    left: "-1000px",
    top: "-1000px",
});

const UserDesignator = observer(() => {
    const { datastore } = useStores();
    if (!datastore.user) {
        return null;
    }
    const name = datastore.user.name;
    const picture = datastore.user.imageUrl;
    return picture ? <Avatar alt={name} src={picture} /> : <Avatar alt={name}>?</Avatar>;
});

function GoogleSignInButton() {
    const { datastore } = useStores();
    const login = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            try {
                const resp = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
                    headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                });
                if (!resp.ok) {
                    throw new Error(String(resp.status));
                }
                const profile = await resp.json();
                datastore.signIn({
                    profileObj: {
                        name: profile.name,
                        imageUrl: profile.picture,
                    },
                });
            } catch {
                datastore.signIn({ error: "Не удалось войти через Google" });
            }
        },
        onError: () => datastore.signIn({ error: "Не удалось войти через Google" }),
    });
    return <Button onClick={() => login()} variant="contained">Войти через Google</Button>;
}

const LoginDialog = observer(() => {
    const { datastore } = useStores();
    return <Dialog open={!datastore.user}>
        <DialogTitle>Будем знакомы</DialogTitle>
        <DialogContent>
            <DialogContentText>
                Чтобы играть в Шляпу, необходимо представиться
            </DialogContentText>
            <DialogActions>
                {loginConfig.googleClientId
                    ? <GoogleSignInButton />
                    : <Typography variant="body2" color="error">Не задан VITE_GOOGLE_CLIENT_ID</Typography>}
            </DialogActions>
            {datastore.loginError && <Typography variant="body2" color="error">{datastore.loginError}</Typography>}
        </DialogContent>
    </Dialog>;
});

const MenuButton = observer(() => {
    const { uistore } = useStores();
    return <MenuIconButton edge="start"
        color="inherit"
        aria-label="menu"
        onClick={() => uistore.setDrawerOpen(true)}
    >
        <i className="material-icons-round">menu</i>
    </MenuIconButton>;
});

const ShareButton = observer(() => {
    const { uistore } = useStores();
    const inputRef = useRef<HTMLInputElement>(null);

    const share = () => {
        const elt = inputRef.current;
        if (!elt) {
            return;
        }
        elt.focus();
        elt.select();
        document.execCommand("copy");
        uistore.beginShowingSharedConfirmation();
    };

    return <>
        <MenuIconButton edge="start"
            color="inherit"
            aria-label="share"
            onClick={share}
        >
            <i className="material-icons-round">share</i>
        </MenuIconButton>
        <HiddenUrl ref={inputRef} value={window.location.href} readOnly />
    </>;
});

const NormalTopBar = observer(() => {
    const { datastore } = useStores();
    const game = datastore.game;
    return <>
        {datastore.game && <MenuButton />}
        <BarTitle variant="h6">
            {game?.gameName ? `Комната: ${game.gameName}` : "Шляпа!"}
        </BarTitle>
        {datastore.game && <ShareButton />}
        <UserDesignator />
        <LoginDialog />
    </>;
});

export default observer(() => {
    const { uistore } = useStores();
    return <AppBar position="static">
        <Toolbar>
            {uistore.showSharedConfirmation
                ? <Typography variant="h6">Ссылка скопирована</Typography>
                : <NormalTopBar />}
        </Toolbar>
    </AppBar>;
});
