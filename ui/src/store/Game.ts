import { action, actionBound, computed, makeObservable, observable } from 'mobx';
import UIfx from 'uifx';
import WebSocketConnection, { ConnectionStatus } from "./WebSocketConnection";
import { GameState, PlayerRole, PlayerState } from "./types";
import UIStore from './UIStore';

const startBell = new UIfx('/start.mp3');
const timeoutBell = new UIfx('/timesup2.mp3');
const wordsOutBell = new UIfx('/wordsout.mp3');

export interface User {
    name: string,
    imageUrl: string | undefined,
}


export interface Player {
    name: string;
    words: number;
    avatar: string | undefined;
}

export type PlayerMap = { [player: string]: Player };

export type TourResults = { [player: string]: number };

export interface GameResults {
    score: {
        [player: string]: {
            total: number;
            explained: number;
            guessed: number;
        }
    };

    explained: TourResults[];
    guessed: TourResults[];
}

export default class Game {
    id: string;
    connected: boolean = false;
    gameName: string | null = null;
    ws: WebSocketConnection;

    gameState: GameState = GameState.SETUP;
    players: PlayerMap = {};
    myState: PlayerState = PlayerState.UNKNOWN;
    myRole: PlayerRole = PlayerRole.WATCHER;
    gameNumWords: number | null = null;
    turnTime: number | null = null;
    tourNumber: number | null = null;
    turnNumber: number | null = null;
    explainer: string | null = null;
    guesser: string | null = null;
    timerStart: Date | null = null;
    timeLeft: number | null = null;
    currentWord: string | null = null;
    turnWords: string[] = [];
    results: GameResults | null = null;

    private readonly commands: { [k: string]: (data: any) => void };
    private uistore: UIStore;

    user: Player;

    constructor(name: string, user: User, uistore: UIStore) {
        makeObservable(this, {
            id: observable,
            connected: observable,
            gameName: observable,
            ws: observable,
            gameState: observable,
            players: observable,
            myState: observable,
            myRole: observable,
            gameNumWords: observable,
            turnTime: observable,
            tourNumber: observable,
            turnNumber: observable,
            explainer: observable,
            guesser: observable,
            timerStart: observable,
            timeLeft: observable,
            currentWord: observable,
            turnWords: observable,
            results: observable,
            playerList: computed,
            onMessageReceived: action,
            updateTimeLeft: actionBound,
            connect: action,
            sendWords: actionBound,
            sendPlay: actionBound,
            sendReady: actionBound,
            sendGuessed: actionBound,
            sendRestart: actionBound,
            cmdGame: actionBound,
            cmdPrepare: actionBound,
            cmdWait: actionBound,
            cmdTour: actionBound,
            cmdTurn: actionBound,
            cmdStart: actionBound,
            cmdNext: actionBound,
            cmdExplained: actionBound,
            cmdMissed: actionBound,
            cmdStop: actionBound,
            cmdFinish: actionBound,
            cmdError: actionBound,
        });
        this.commands = {
            game: this.cmdGame,
            prepare: this.cmdPrepare,
            wait: this.cmdWait,
            tour: this.cmdTour,
            turn: this.cmdTurn,
            start: this.cmdStart,
            next: this.cmdNext,
            explained: this.cmdExplained,
            missed: this.cmdMissed,
            stop: this.cmdStop,
            finish: this.cmdFinish,
            error: this.cmdError,
        };
        this.id = name;
        this.uistore = uistore;
        this.ws = new WebSocketConnection(name);
        this.ws.reconnect();
        this.ws.subscribeReceiver(this.onMessageReceived);
        this.user = {
            name: user.name || 'Unknown',
            words: 0,
            avatar: user.imageUrl || undefined,
        };
        setInterval(this.updateTimeLeft, 1000);
        if (this.ws.connectionStatus === ConnectionStatus.Established) {
            // Otherwise, connect() will be called when connection is established.
            this.connect();
        }
    }

    get playerList(): Player[] {
        return Object.getOwnPropertyNames(this.players)
            .sort()
            .map((p) => this.players[p]);
    }

    onMessageReceived = (data: any) => {
        if (data === null) {
            this.connect();
        } else {
            this.commands[data?.cmd]?.(data);
        }
    };

    updateTimeLeft() {
        if (!this.timerStart) {
            this.timeLeft = null;
            return;
        }
        const timePassed = (new Date().getTime() - this.timerStart.getTime());
        this.timeLeft = Math.ceil((this.turnTime! - timePassed / 1000));
    }

    connect = () => {
        this.ws.send({
            cmd: 'name',
            name: this.user.name,
            avatar: this.user.avatar,
        });
        this.tourNumber = null;
        this.turnNumber = null;
        this.results = null;
    };

    sendWords(words: string[]) {
        this.ws.send({
            cmd: 'words',
            words: words,
        });
        this.myState = PlayerState.WAITSTART;
    }

    sendPlay() {
        this.ws.send({
            cmd: 'play'
        });
    }

    sendReady() {
        this.ws.send({
            cmd: 'ready'
        });
        this.myState = PlayerState.READY;
    }

    sendGuessed(correctly: boolean) {
        this.ws.send({
            cmd: 'guessed',
            guessed: correctly,
        });
        if (this.myState === PlayerState.LAST_ANSWER) {
            this.myState = PlayerState.FINISH;
        }
    }

    sendRestart() {
        this.ws.send({
            cmd: 'restart',
        });
        this.myState = PlayerState.UNKNOWN;
        this.gameState = GameState.SETUP;
    }

    cmdGame(data: any) {
        this.gameName = data.name || 'Неизвестная игра';
        this.gameNumWords = data.numwords || null;
        this.turnTime = data.timer || null;
        this.gameState = data.state;
        this.myState = data.state === GameState.SETUP ? PlayerState.WORDS : PlayerState.WAIT;
        this.results = null;
    };

    cmdPrepare(data: { players: { [player: string]: any[] } }) {
        this.players = {};
        for (const [name, v] of Object.entries(data.players)) {
            this.players[name] = {
                name: name,
                words: v[0],
                avatar: v[1] || `https://robohash.org/${name}?set=set4`
            };
        }
    };

    cmdWait(data: any) {
        this.gameState = GameState.SETUP;
    };

    cmdTour(data: any) {
        this.tourNumber = data.tour === undefined ? null : data.tour;
        this.gameState = GameState.PLAY;
        this.myState = PlayerState.WAIT;
        this.uistore.setTourDialogOpen(true);
    };

    cmdTurn(data: any) {
        this.turnNumber = data.turn || null;
        this.explainer = data.explain || null;
        this.guesser = data.guess || null;
        this.timerStart = null;
        if (this.explainer === this.user?.name) {
            this.myState = PlayerState.BEGIN;
            this.myRole = PlayerRole.EXPLAINER;
        } else if (this.guesser === this.user?.name) {
            this.myState = PlayerState.BEGIN;
            this.myRole = PlayerRole.GUESSER;
        } else {
            this.myState = PlayerState.WAIT;
            this.myRole = PlayerRole.WATCHER;
        }
        this.turnWords = [];
    };

    cmdStart(data: any) {
        if (this.myRole !== PlayerRole.WATCHER) {
            this.myState = PlayerState.PLAY;
            startBell.play();
        }
        this.timerStart = new Date();
        this.updateTimeLeft();
    };

    cmdNext(data: any) {
        this.currentWord = data.word;
    };

    cmdExplained(data: any) {
        this.turnWords.push(data.word);
    };

    cmdMissed(data: any) {
        this.turnWords.push('--- не угадали ---');
    };

    cmdStop(data: any) {
        if (data.reason === 'timer') {
            timeoutBell.play();
            this.myState = PlayerState.LAST_ANSWER;
        } else {
            wordsOutBell.play();
            // reason = empty
            this.myState = PlayerState.FINISH;
        }
    };

    cmdFinish(data: any) {
        this.gameState = GameState.FINISH;
        this.timerStart = null;
        this.results = data.results || null;
    };

    cmdError(data: any) {

    };
}