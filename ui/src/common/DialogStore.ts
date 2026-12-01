import { action, actionBound, makeObservable, observable } from "mobx";

export class DialogStore {
    isOpen = false;
    callback: () => void;

    constructor(callback: () => void) {
        this.callback = callback;
    }

    open() {
        this.isOpen = true;
    }

    close() {
        this.isOpen = false;
    }

    submit() {
        this.isOpen = false;
        this.callback();
    }

    change(field: string) {
        return action((ev: any) => {
            // @ts-ignore
            this[field] = ev.target.value
        })
    }

    changenum(field: string) {
        return action((ev: any) => {
            // @ts-ignore
            this[field] = parseFloat(ev.target.value);
        })
    }
}

export function bindDialog(store: DialogStore, extra: Record<string, unknown> = {}) {
    makeObservable(store, {
        isOpen: observable,
        open: actionBound,
        close: actionBound,
        submit: actionBound,
        ...extra,
    });
}
