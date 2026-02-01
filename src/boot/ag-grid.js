import { boot } from 'quasar/wrappers'
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community'

export default boot(() => {
    ModuleRegistry.registerModules([AllCommunityModule])
})
