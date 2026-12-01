import React from "react";
import { Typography } from "@mui/material";
import { Card, MidCard } from "common/Card";
import { observer } from "mobx-react";
import TurnDescription from "./TurnDescription";
import { StoreContext } from "store/stores";

class WaitingPlayerInterface extends React.Component {
    static contextType = StoreContext;
    declare context: React.ContextType<typeof StoreContext>;

    render() {
        const { game } = this.context!.datastore;
        if (!game) {
            return <MidCard><Typography variant="h2">Ожидайте хода</Typography></MidCard>;
        }

        return <>
            <TurnDescription />
            {(game?.turnWords || []).map((w: string, i: number) => <Card key={i}>
                <Typography variant="body2" className="centered">{w}</Typography>
            </Card>)}
        </>
    }
}

export default observer(WaitingPlayerInterface);
