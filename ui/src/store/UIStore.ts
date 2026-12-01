import { action, makeAutoObservable } from "mobx";

export default class UIStore {
    drawerOpen = false;
    tourDialogOpen = false;
    showSharedConfirmation = false;

    constructor() {
        makeAutoObservable(this, {}, { autoBind: true });
    }

    setDrawerOpen(state: boolean) {
        this.drawerOpen = state;
    }

    setTourDialogOpen(state: boolean) {
        this.tourDialogOpen = state;
    }

    beginShowingSharedConfirmation() {
        this.showSharedConfirmation = true;
        setTimeout(action(() => {
            this.showSharedConfirmation = false;
        }), 2000);
    }
}
