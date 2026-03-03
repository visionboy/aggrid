import { defineStore } from 'pinia'

const generateMockData = () => {
    const data = []
    const types = ['TP1', 'TP2']
    for (let i = 1; i <= 50; i++) {
        data.push({
            TYPE: types[Math.floor(Math.random() * types.length)],
            col1: `샘플 데이터 ${i}-1`,
            col2: `샘플 데이터 ${i}-2`
        })
    }
    return data
}

export const useDataStore = defineStore('data', {
    state: () => ({
        savedData: generateMockData()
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
