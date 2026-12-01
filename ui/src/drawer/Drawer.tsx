import React from 'react';
import { Drawer } from '@mui/material';
import { observer } from 'mobx-react';

import { GameState } from 'store/types';
import UnstartedDrawer from 'drawer/UnstartedDrawer';
import { useStores } from 'store/stores';

export default observer(() => {
    const { uistore, datastore } = useStores();
    let drawerContent: React.ReactElement | undefined;
    if (datastore!.game?.gameState === GameState.SETUP) {
        drawerContent = <UnstartedDrawer />;
    } else {
        return null;
    }

    return <Drawer open={uistore!.drawerOpen} onClose={() => uistore!.setDrawerOpen(false)}>
        {drawerContent}
    </Drawer>;
});