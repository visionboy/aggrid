<template>
  <q-dialog v-model="isOpen" persistent>
    <q-card style="min-width: 800px; max-width: 1000px;">
      <q-card-section class="row items-center q-pb-none">
        <div class="text-h6">데이터 관리</div>
        <q-space />
        <q-btn icon="close" flat round dense @click="closeModal" />
      </q-card-section>

      <q-card-section>
        <div class="q-mb-md row q-gutter-sm">
          <q-btn color="primary" label="추가" @click="addRow" />
          <q-btn color="negative" label="삭제" @click="deleteRows" />
          <q-btn color="positive" label="저장" @click="saveData" />
        </div>

        <div class="ag-theme-quartz" style="height: 500px;">
          <ag-grid-vue
            ref="gridRef"
            style="width: 100%; height: 100%;"
            :columnDefs="columnDefs"
            :rowData="rowData"
            :defaultColDef="defaultColDef"
            :rowSelection="'multiple'"
            :context="gridContext"
            @grid-ready="onGridReady"
          />
        </div>
      </q-card-section>
    </q-card>

    <!-- 검색 모달 -->
    <SearchModal
      v-model="showSearchModal"
      :parent-type="currentParentType"
      @select="onSearchSelect"
    />
  </q-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { AgGridVue } from 'ag-grid-vue3'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-quartz.css'
import { useDataStore } from '../stores/dataStore'
import SearchModal from './SearchModal.vue'
import Col1CellEditor from './cellEditors/Col1CellEditor.vue'
import Col2CellEditor from './cellEditors/Col2CellEditor.vue'
import TypeCellEditor from './cellEditors/TypeCellEditor.vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue'])

const dataStore = useDataStore()
const gridRef = ref(null)
const gridApi = ref(null)
const rowData = ref([])
const showSearchModal = ref(false)
const currentParentType = ref('')
const currentCallback = ref(null)

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const columnDefs = [
  {
    headerName: '',
    checkboxSelection: true,
    headerCheckboxSelection: true,
    width: 50,
    pinned: 'left'
  },
  {
    field: 'TYPE',
    headerName: 'TYPE',
    width: 120,
    editable: true,
    cellEditor: TypeCellEditor,
    cellStyle: params => {
      const styles = { padding: '0' } // 셀 패딩 제거
      if (params.node.isEditing && params.colDef.field === 'TYPE') {
        styles.backgroundColor = '#e0e0e0'
      }
      return styles
    }
  },
  {
    field: 'col1',
    headerName: 'col1',
    flex: 1,
    editable: true,
    cellEditor: Col1CellEditor,
    cellStyle: params => {
      const styles = { padding: '0' }
      if (params.data && params.data.TYPE === 'TP2') {
        styles.backgroundColor = '#87CEEB' // 하늘색
      } else {
        styles.backgroundColor = '#000000'
      }
      return styles
    }
  },
  {
    field: 'col2',
    headerName: 'col2',
    flex: 1,
    editable: true,
    cellEditor: Col2CellEditor,
    cellStyle: { padding: '0' }
  }
]

const defaultColDef = {
  sortable: true,
  filter: true,
  resizable: true
}

// Grid Context - 검색 모달 열기 함수 전달
const gridContext = {
  openSearchModal: (rowNodeId, callback) => {
    // ID로 Row Node를 찾음 (정렬/필터링에도 안전)
    const rowNode = gridApi.value.getRowNode(rowNodeId)
    if (rowNode) {
      const rowData = rowNode.data
      currentParentType.value = rowData.TYPE || ''
      currentCallback.value = callback
      showSearchModal.value = true
    }
  }
}

const onGridReady = (params) => {
  gridApi.value = params.api
  
  // 모달이 열릴 때 Store에 저장된 데이터가 있으면 로드
  const savedData = dataStore.getSavedData
  if (savedData && savedData.length > 0) {
    // 깊은 복사로 참조 끊기
    rowData.value = JSON.parse(JSON.stringify(savedData))
  }
}

const addRow = () => {
  const newRow = {
    TYPE: 'TP1',
    col1: '',
    col2: ''
  }
  
  if (gridApi.value) {
    // Transaction API를 사용하여 행 추가 (그리드 즉시 갱신)
    gridApi.value.applyTransaction({ add: [newRow] })
  } else {
    // 그리드 준비 전이면 rowData에 직접 추가
    rowData.value = [...rowData.value, newRow]
  }
}

const deleteRows = () => {
  if (!gridApi.value) return
  
  const selectedRows = gridApi.value.getSelectedRows()
  if (selectedRows.length === 0) {
    return
  }
  
  // Transaction API를 사용하여 행 삭제 (그리드 즉시 갱신)
  gridApi.value.applyTransaction({ remove: selectedRows })
}

const saveData = () => {
  if (!gridApi.value) return

  // 그리드의 모든 행 데이터를 순회하며 수집
  const allData = []
  gridApi.value.forEachNode((node) => {
    allData.push(node.data)
  })
  
  dataStore.saveData(allData)
  closeModal()
}

const closeModal = () => {
  isOpen.value = false
}

const onSearchSelect = (selectedValue) => {
  if (currentCallback.value) {
    currentCallback.value(selectedValue)
    currentCallback.value = null
  }
}

// 모달이 열릴 때마다 데이터 리로드
watch(isOpen, (val) => {
  if (val) {
    const savedData = dataStore.getSavedData
    // 깊은 복사로 참조 끊기
    const dataToLoad = savedData && savedData.length > 0 ? JSON.parse(JSON.stringify(savedData)) : []
    
    // API 직접 호출 대신 Vue 반응형 데이터를 업데이트하여 안정성 확보
    rowData.value = dataToLoad
  }
})
</script>

<style scoped>
.ag-theme-quartz {
  --ag-border-color: #e0e0e0;
}
</style>
