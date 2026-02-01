<template>
  <q-page class="q-pa-md">
    <div class="q-mb-md">
      <q-btn
        color="primary"
        label="데이터 관리 열기"
        icon="grid_on"
        @click="openModal"
      />
    </div>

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

    <!-- 데이터 그리드 모달 -->
    <DataGridModal v-model="showModal" />
  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useDataStore } from '../stores/dataStore'
import DataGridModal from '../components/DataGridModal.vue'

const dataStore = useDataStore()
const showModal = ref(false)

const savedData = computed(() => dataStore.getSavedData)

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

const openModal = () => {
  showModal.value = true
}
</script>

<style scoped>
.saved-data-section {
  max-width: 1200px;
}
</style>
