import React from "react";
import { action } from "mobx";
import { observer } from "mobx-react";
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Input,
    styled,
} from "@mui/material";
import { observable } from "mobx";

import { bindDialog, DialogStore } from "common/DialogStore";
import { Card } from "common/Card";
import { StoreContext } from "store/stores";

interface WordCardProps {
    word: string,
    onDelete: () => void,
}

class WordCard extends React.Component<WordCardProps, {}> {
    render() {
        return <Card>
            <div className="content">{this.props.word}</div>
            <IconButton className="icon" onClick={this.props.onDelete}><i
                className="material-icons-round">delete</i></IconButton>
        </Card>;
    }
}

const WordCardView = observer(WordCard);

class AddWordDialogStore extends DialogStore {
    word = "";

    constructor(callback: () => void) {
        super(callback);
        bindDialog(this, { word: observable });
    }
}

class AddButton extends React.Component {
    static contextType = StoreContext;
    declare context: React.ContextType<typeof StoreContext>;

    submit = action(() => {
        this.ds.word = this.ds.word.toLowerCase().replace(/^\S/, l => l.toUpperCase())
        this.context!.datastore.addOwnWord(this.ds.word);
    });

    ds: AddWordDialogStore = new AddWordDialogStore(this.submit);

    render() {
        return <Card>
            <Button className="full-width-button" onClick={this.ds.open}><i className="material-icons-round">add</i></Button>
            <Dialog open={this.ds.isOpen} onClose={this.ds.close}>
                <DialogTitle>Введите новое слово</DialogTitle>
                <form onSubmit={(ev) => {
                    ev.preventDefault();
                    this.ds.submit()
                }}>
                    <DialogContent>
                        <Input onChange={this.ds.change("word")} autoFocus value={this.ds.word} />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={this.ds.close}>Отмена</Button>
                        <Button type="submit">OK</Button>
                    </DialogActions>
                </form>
            </Dialog>
        </Card>;
    }
}

const AddButtonView = observer(AddButton);

const BottomButton = styled(Box)(({ theme }) => ({
    position: "absolute",
    bottom: "32px",
    right: "16px",
    boxShadow: "0 0 4px black",
    borderRadius: "24px",
    backgroundColor: theme.palette.secondary.main,
    color: theme.palette.secondary.contrastText,
    height: "48px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    "& .button": {
        width: "100%",
        height: "100%",
    },
}));

const WordList = styled(Box)({
    flexGrow: 1,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "stretch",
    overflow: "auto",
    width: "100%",
    padding: "8px 8px 0 8px",
});

class WordsEntry extends React.Component {
    static contextType = StoreContext;
    declare context: React.ContextType<typeof StoreContext>;

    deleteWord = (w: string) => {
        this.context!.datastore.deleteOwnWord(w);
    };

    commitWords = () => {
        this.context!.datastore.sendWords();
    };

    render() {
        const words = this.context!.datastore.ownWords;
        return <>
            <WordList>
                {words.map((w) => <WordCardView word={w} onDelete={() => this.deleteWord(w)} key={w} />)}
                {words.length < this.context!.datastore.game!.gameNumWords! && <AddButtonView />}
            </WordList>
            <BottomButton>
                <Button className="button" onClick={this.commitWords}><i className="material-icons-round">check</i>Готово</Button>
            </BottomButton>
        </>;
    }
}

export default observer(WordsEntry);
