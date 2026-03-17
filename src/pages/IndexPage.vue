<template>
  <q-page class="q-pa-md">
    <div class="q-mb-md">
      <q-btn
        color="primary"
        label="데이터 관리 열기"
        icon="grid_on"
        @click="openModal"
      />
      <q-btn
        color="secondary"
        label="엔터프라이즈 데이터 관리 열기"
        icon="business"
        @click="openEtModal"
        class="q-ml-sm"
      />
    </div>

    <q-date-picker
      v-model="myDate2"
      label="아이콘만 클릭 가능"
    />

    <div class="q-my-md" style="max-width: 300px">
      <q-select
        ref="selectRef"
        filled
        v-model="selectedOption"
        :options="options"
        label="옵션을 선택하세요"
      />
    </div>

    <div v-html="htmlContent" @click="handleHtmlClick"></div>

    <div v-if="savedData.length > 0" class="saved-data-section">
      <h5 class="q-mt-none q-mb-md">저장된 데이터</h5>
      <q-table
        :rows="savedData"
        :columns="tableColumns"
        row-key="index"
        flat
        bordered
      />
    </div>

    <div v-else class="text-center q-pa-xl text-grey-6">
      저장된 데이터가 없습니다. "데이터 관리 열기" 버튼을 클릭하여 데이터를 추가하세요.
    </div>

    <div style="height: 1000px;">
      asdfsdf
    </div>


    <!-- 데이터 그리드 모달 -->
    <DataGridModal v-model="showModal" :columnDefs="columnDefs" />
    <DataGridEtModal v-model="showEtModal" :columnDefs="columnDefs" />
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useDataStore } from '../stores/dataStore'
import DataGridModal from '../components/DataGridModal.vue'
import DataGridEtModal from '../components/DataGridEtModal.vue'
import QDatePicker from '../components/QDatePicker.vue'
import Col1CellEditor from '../components/cellEditors/Col1CellEditor.vue'
import Col2CellEditor from '../components/cellEditors/Col2CellEditor.vue'
import TypeCellEditor from '../components/cellEditors/TypeCellEditor.vue'
const dataStore = useDataStore()
const showModal = ref(false)
const showEtModal = ref(false)
const date = ref('2026/02/17')
const savedData = computed(() => dataStore.getSavedData)
const datetime = ref('2026-02-17 10:00')
const tab = ref('date') // 기본적으로 날짜 탭을 먼저 보여줌

const myDate1 = ref('2026/02/17')
const myDate2 = ref('2026/05/01')

const selectedOption = ref(null)
const options = ref(['Google', 'Facebook', 'Twitter', 'Apple', 'Oracle','Google', 'Facebook', 'Twitter', 'Apple', 'Oracle','Google', 'Facebook', 'Twitter', 'Apple', 'Oracle'])
const selectRef = ref(null)

const handleScroll = () => {
  if (!selectRef.value) return
  const el = selectRef.value.$el
  if (!el) return
  const rect = el.getBoundingClientRect()
  const isVisible =
    rect.bottom > 0 &&
    rect.top < (window.innerHeight || document.documentElement.clientHeight)
  if (!isVisible) {
    selectRef.value.hidePopup()
  }
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, true)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll, true)
})

const htmlContent = ref('<a href="#" class="getUserInfo" data-age="30" data-name="albert">click</a>');

const handleHtmlClick = (event) => {
  // 클릭된 요소가 내가 원하는 클래스를 가졌는지 확인
  const target = event.target;
  if (target.classList.contains('getUserInfo')) {
    const age = target.getAttribute('data-age');
    const name = target.getAttribute('data-name');
    func1("userName:"+name+" ,age:"+age);
  }
};

const func1 = (id) => {
  alert(id);
  console.log("이벤트 위임으로 호출됨! ID:", id);
};

const tableColumns = [
  {
    name: 'TYPE',
    label: 'TYPE',
    field: 'TYPE',
    align: 'left',
    sortable: true
  },
  {
    name: 'col1',
    label: 'col1',
    field: 'col1',
    align: 'left',
    sortable: true
  },
  {
    name: 'col2',
    label: 'col2',
    field: 'col2',
    align: 'left',
    sortable: true
  }
]

const columnDefs = ref([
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
    // cellStyle: params => {
    //   const styles = { padding: '0' }
    //   if (params.data && params.data.TYPE === 'TP2') {
    //     styles.backgroundColor = '#87CEEB' // 하늘색
    //   } else {
    //     styles.backgroundColor = '#000000'
    //   }
    //   return styles
    // },
    filterParams: {
      filterOptions: ['contains', 'notContains']
    }
  },
  {
    field: 'col2',
    headerName: 'col2',
    flex: 1,
    editable: true,
    cellEditor: Col2CellEditor,
    cellStyle: { padding: '0' },
    filterParams: {
      filterOptions: ['contains', 'notContains']
    }
  }
])

const openModal = () => {
  showModal.value = true
}

const openEtModal = () => {
  showEtModal.value = true
}
</script>

<style scoped>
.saved-data-section {
  max-width: 1200px;
}
</style>
