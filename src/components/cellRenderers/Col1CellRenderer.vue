<template>
  <div class="col1-cell-renderer" @dblclick.stop="startEdit">
    <div v-if="!isEditing" class="display-mode">
      {{ displayValue }}
    </div>
    <input
      v-else
      ref="inputRef"
      v-model="editValue"
      class="edit-mode"
      @blur="finishEdit"
      @keyup.enter="finishEdit"
    />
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
</script>

<style scoped>
.col1-cell-renderer {
  width: 100%;
  height: 100%;
}

.display-mode {
  padding: 0 8px;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center; /* 텍스트 세로 중앙 정렬 */
  min-height: 24px; /* 최소 높이 보장 */
}

.edit-mode {
  width: 100%;
  height: 100%;
  padding: 0 8px;
  border: none;
  outline: none;
  background-color: #e0e0e0;
  font-family: inherit;
  font-size: inherit;
}
</style>
