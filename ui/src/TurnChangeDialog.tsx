import React from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, DialogContentText, Button } from "@mui/material";

import tourDescription from "tourDescription";
import { observer } from "mobx-react";
import { useStores } from "store/stores";

export default observer(() => {
    const { datastore, uistore } = useStores();
    if (!datastore.game) {return null}
    const {tourDialogOpen, setTourDialogOpen} = uistore;
    const {tourNumber} = datastore.game;
    return <Dialog open={tourDialogOpen} onClose={() => setTourDialogOpen(false)}>
        <DialogTitle>Смена тура</DialogTitle>
        <DialogContent>
            <DialogContentText>
                {tourDescription[tourNumber!]}
            </DialogContentText>
        </DialogContent>
        <DialogActions>
            <Button onClick={()=>setTourDialogOpen(false)}>Да!</Button>
        </DialogActions>
    </Dialog>
});