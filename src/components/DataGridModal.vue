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
            :columnDefs="processedColumnDefs"
            :defaultColDef="defaultColDef"
            :rowSelection="'multiple'"
            :context="gridContext"
            :localeText="AG_GRID_LOCALE_KO"
            :pagination="true"
            :paginationPageSize="5"
            :paginationPageSizeSelector="[5, 10, 20, 50, 100]"
            :alwaysMultiSort="true"
            :rowModelType="'infinite'"
            :cacheBlockSize="5"
            @grid-ready="onGridReady"
            @cell-clicked="onCellClicked"
          />

          <!-- <ag-grid-vue
          style="width: 100%; height: 100%;"
          :columnDefs="columnDefs"
          :defaultColDef="defaultColDef"
          :rowModelType="'serverSide'"
          :pagination="true"
          :paginationPageSize="5"
          :cacheBlockSize="5"
          @grid-ready="onGridReady"
        /> -->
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
import { fetchPage } from '../services/mockDataService'


const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  columnDefs: {
    type: Array,
    required: true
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

const processedColumnDefs = computed(() => {
  return props.columnDefs.map(colDef => {
    const newColDef = { ...colDef }
    if (newColDef.filterParams && newColDef.filterParams.filterOptions) {
      newColDef.filterParams = { ...newColDef.filterParams }
      delete newColDef.filterParams.filterOptions
    }
    return newColDef
  })
})



const AG_GRID_LOCALE_KO = {
  contains: '포함',
  notContains: '포함하지 않음',
  startsWith: '시작함',
  endsWith: '끝남',
  equals: '같음',
  notEqual: '같지 않음',
  blank: '비어 있음',
  notBlank: '비어 있지 않음',
  empty: '선택...',
  andCondition: '그리고',
  orCondition: '또는',
  filterOoo: '검색...',
  clearFilter: '초기화',
  applyFilter: '적용',
  cancelFilter: '취소',
  selectAll: '(전체 선택)',
  searchOoo: '검색...',
  noMatches: '결과 없음',

  // 페이징 설정
  page: '페이지',
  more: '더보기',
  to: '-',
  of: '/',
  next: '다음',
  last: '마지막',
  first: '처음',
  previous: '이전',
  loadingOoo: '로딩 중...',
  pageSizeSelectorLabel: '페이지 당 보기:'
}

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

  // Infinite Row Model DataSource 선언
  const dataSource = {
    rowCount: null, // 초기에는 길이를 모르므로 null로 둡니다
    getRows: async (agParams) => {
      try {
        // 서버사이드 데이터 요청
        const { startRow, endRow, sortModel, filterModel } = agParams

        const response = await fetchPage(startRow, endRow, filterModel, sortModel)

        // ag-grid에 데이터 전달 및 실제 전체 건수 전달
        agParams.successCallback(response.rows, response.totalCount)
      } catch (error) {
        agParams.failCallback()
      }
    }
  }

  // 그리드에 생성한 DataSource 등록
  params.api.setGridOption('datasource', dataSource)


  // 서버 사이드 데이터소스 (Server-Side Datasource) 객체 생성
  // import 'ag-grid-enterprise'

  // // 1. 서버 사이드 데이터소스 (Server-Side Datasource) 객체 생성
  // const serverSideDatasource = {
  //   getRows: async (agParams) => {
  //     try {
  //       // agParams.request 안에는 다음과 같은 풍부한 서버사이드 정보가 들어있습니다.
  //       // startRow, endRow, sortModel, filterModel 외에도
  //       // rowGroupCols(그룹핑), valueCols(집계), pivotCols(피벗) 정보들이 포함됩니다.
  //       const request = agParams.request

  //       console.log("서버로 전송되는 Request 객체: ", request)
  //       // API 호출 (현재 만들어둔 mock API 활용 예시)
  //       const response = await fetchPage(
  //           request.startRow,
  //           request.endRow,
  //           request.filterModel,
  //           request.sortModel
  //       )
  //       // 2. 서버에서 받은 데이터(rows)와 전체 건수(rowCount)를 그리드에 전달하여 렌더링
  //       agParams.success({
  //         rowData: response.rows,
  //         rowCount: response.totalCount
  //       })
  //     } catch (error) {
  //       // 실패 시 에러 처리
  //       console.error(error)
  //       agParams.fail()
  //     }
  //   }
  // }
  // // 3. 그리드 API에 서버사이드 데이터소스를 등록
  // params.api.setServerSideDatasource(serverSideDatasource)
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

const onCellClicked = (params) => {
  params.api.startEditingCell({
    rowIndex: params.rowIndex,
    colKey: params.column.getId()
  })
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
:deep(.ag-sort-order) {
  display: none !important;
}
</style>
