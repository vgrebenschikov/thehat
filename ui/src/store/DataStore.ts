import { action, computed, makeObservable, observable } from "mobx";
import UIStore from "store/UIStore";
import Game, { User } from "./Game";

const USER_KEY = "hat.user";

function loadUser(): User | null {
    if (typeof localStorage === "undefined") {
        return null;
    }
    const saved = localStorage.getItem(USER_KEY);
    if (!saved) {
        return null;
    }
    try {
        return JSON.parse(saved) as User;
    } catch {
        localStorage.removeItem(USER_KEY);
        return null;
    }
}

export default class DataStore {
    user: User | null = null;
    userName = "";
    loginError: string | null = null;

    game: Game | null = null;

    ownWords: string[] = [];

    private uistore: UIStore;

    get currentGame() {
        if (this.game === null) {
            return null;
        }
        return this.game.id;
    };

    constructor(uistore: UIStore) {
        this.uistore = uistore;
        this.user = loadUser();
        makeObservable(this, {
            user: observable,
            userName: observable,
            loginError: observable,
            game: observable,
            ownWords: observable,
            currentGame: computed,
            signIn: action,
            joinGame: action,
            deleteOwnWord: action,
            addOwnWord: action,
            sendWords: action,
        });
    }

    signIn = (response: any) => {
        console.log("resp=", response);
        if (response.profileObj) {
            this.user = response.profileObj;
            if (typeof localStorage !== "undefined") {
                localStorage.setItem(USER_KEY, JSON.stringify(this.user));
            }
        } else if (response.error) {
            this.loginError = response.error;
        }
    };

    createGame = async (name: string, numwords: number, timer: number) => {
        const url = process.env.NODE_ENV === "development"
            ? `//${window.location.hostname}:8088/games`
            : `//${window.location.host}/games`;

        const resp = await fetch(url, {
            method: "POST",
            cache: "no-cache",
            redirect: "follow",
            referrerPolicy: "no-referrer",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ name, numwords, timer }),
        });
        const ret = await resp.json();
        return ret.id;
    };

    joinGame = (name: string) => {
        if (this.game?.id !== name) {
            this.game = new Game(name, this.user!, this.uistore);
        }
    };

    searchGame = async (name: string) => {
        const base = process.env.NODE_ENV === "development"
            ? `//${window.location.hostname}:8088/games`
            : `//${window.location.host}/games`;
        let url = new URL(base);
        url.search = new URLSearchParams({ name }).toString();

        const resp = await fetch(url.toString()).then(res => res.json());
        if (resp.length !== 1) {
            return "";
        }
        return resp[0].id;
    };

    get inGame(): boolean {
        return !!this.game;
    }

    deleteOwnWord(w: string) {
        this.ownWords = this.ownWords.filter((ow) => (ow !== w));
    }

    addOwnWord(w: string) {
        this.ownWords.indexOf(w) === -1 && this.ownWords.push(w);
    }

    async sendWords() {
        this.game?.sendWords(this.ownWords);
        this.ownWords = [];
    }
}
