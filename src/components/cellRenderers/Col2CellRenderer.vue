<template>
  <div class="col2-cell-renderer" @dblclick.stop="startEdit">
    <div v-if="!isEditing" class="display-mode">
      <span>{{ displayValue }}</span>
      <q-icon
        name="search"
        class="search-icon"
        @click.stop="openSearchModal"
      />
    </div>
    <div v-else class="edit-mode-container">
      <input
        ref="inputRef"
        v-model="editValue"
        class="edit-mode"
        @blur="finishEdit"
        @keyup.enter="finishEdit"
      />
      <q-icon
        name="search"
        class="search-icon"
        @click.stop="openSearchModal"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const props = defineProps({
  params: {
    type: Object,
    required: true
  }
})

const isEditing = ref(false)
const editValue = ref('')
const displayValue = ref('')
const inputRef = ref(null)

onMounted(() => {
  displayValue.value = props.params.value || ''
  editValue.value = displayValue.value
})

const startEdit = () => {
  isEditing.value = true
  editValue.value = displayValue.value
  setTimeout(() => {
    inputRef.value?.focus()
  }, 0)
}

const finishEdit = () => {
  isEditing.value = false
  displayValue.value = editValue.value
  props.params.setValue(editValue.value)
}

const openSearchModal = () => {
  // 부모 컴포넌트로 이벤트 전달 - 노드 ID를 전달하여 정렬/필터링 후에도 정확한 행을 찾을 수 있게 함
  if (props.params.context && props.params.context.openSearchModal) {
    props.params.context.openSearchModal(props.params.node.id, (selectedValue) => {
      displayValue.value = selectedValue
      editValue.value = selectedValue
      props.params.setValue(selectedValue)
    })
  }
}
</script>

<style scoped>
.col2-cell-renderer {
  width: 100%;
  height: 100%;
}

.display-mode {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 100%;
  padding: 0 8px;
  min-height: 24px;
}

.edit-mode-container {
  display: flex;
  align-items: center;
  width: 100%;
  background-color: #e0e0e0;
}

.edit-mode {
  flex: 1;
  height: 100%;
  padding: 0 8px;
  border: none;
  outline: none;
  background-color: #e0e0e0;
  font-family: inherit;
  font-size: inherit;
}

.search-icon {
  cursor: pointer;
  padding: 0 8px;
  color: #1976d2;
}

.search-icon:hover {
  color: #1565c0;
}
</style>
