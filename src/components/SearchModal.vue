<template>
  <q-dialog v-model="isOpen" persistent>
    <q-card style="min-width: 600px; max-width: 800px;">
      <q-card-section class="row items-center q-pb-none">
        <div class="text-h6">검색</div>
        <q-space />
        <q-btn icon="close" flat round dense @click="closeModal" />
      </q-card-section>

      <q-card-section>
        <div class="q-mb-md">
          <q-select
            v-model="selectedType"
            :options="typeOptions"
            label="TYPE"
            outlined
            dense
            @update:model-value="filterData"
          />
        </div>

        <div class="ag-theme-quartz" style="height: 400px;">
          <ag-grid-vue
            style="width: 100%; height: 100%;"
            :columnDefs="columnDefs"
            :rowData="filteredData"
            :defaultColDef="defaultColDef"
            @row-double-clicked="onRowDoubleClicked"
          />
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { AgGridVue } from 'ag-grid-vue3'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-quartz.css'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  parentType: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue', 'select'])

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const selectedType = ref('')
const typeOptions = ['TP1', 'TP2']

// 샘플 데이터
const sampleData = [
  { TYPE: 'TP1', NAME: 'AAA1', VALUE: 'AAA1_VALUE' },
  { TYPE: 'TP1', NAME: 'AAA2', VALUE: 'AAA2_VALUE' },
  { TYPE: 'TP1', NAME: 'AAA3', VALUE: 'AAA3_VALUE' },
  { TYPE: 'TP2', NAME: 'BBB1', VALUE: 'BBB1_VALUE' },
  { TYPE: 'TP2', NAME: 'BBB2', VALUE: 'BBB2_VALUE' },
  { TYPE: 'TP2', NAME: 'BBB3', VALUE: 'BBB3_VALUE' }
]

const filteredData = ref([])

const columnDefs = [
  { field: 'TYPE', headerName: 'TYPE', width: 100 },
  { field: 'NAME', headerName: 'NAME', flex: 1 },
  { field: 'VALUE', headerName: 'VALUE', flex: 1 }
]

const defaultColDef = {
  sortable: true,
  filter: true,
  resizable: true
}

const filterData = () => {
  if (selectedType.value) {
    filteredData.value = sampleData.filter(item => item.TYPE === selectedType.value)
  } else {
    filteredData.value = [...sampleData]
  }
}

// 부모 TYPE 값이 변경되면 자동으로 필터링
watch(() => props.parentType, (newType) => {
  if (newType) {
    selectedType.value = newType
    filterData()
  }
}, { immediate: true })

const onRowDoubleClicked = (event) => {
  const selectedValue = event.data.NAME
  emit('select', selectedValue)
  closeModal()
}

const closeModal = () => {
  isOpen.value = false
}

// 모달이 열릴 때 초기화
watch(isOpen, (newVal) => {
  if (newVal) {
    if (props.parentType) {
      selectedType.value = props.parentType
    } else {
      selectedType.value = ''
    }
    filterData()
  }
})
</script>

<style scoped>
.ag-theme-quartz {
  --ag-border-color: #e0e0e0;
}
</style>
