import React, { createContext, useContext } from "react";
import DataStore from "./DataStore";
import UIStore from "./UIStore";

export type Stores = {
    datastore: DataStore;
    uistore: UIStore;
};

export const StoreContext = createContext<Stores | null>(null);

export function useStores(): Stores {
    const stores = useContext(StoreContext);
    if (!stores) {
        throw new Error("StoreContext is missing");
    }
    return stores;
}
