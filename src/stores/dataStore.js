import { defineStore } from 'pinia'

export const useDataStore = defineStore('data', {
    state: () => ({
        savedData: []
    }),

    getters: {
        getSavedData: (state) => state.savedData
    },

    actions: {
        saveData(data) {
            this.savedData = [...data]
        },

        clearData() {
            this.savedData = []
        }
    }
})
