<template>
  <div class="col1-cell-editor">
    <input
      ref="inputRef"
      v-model="value"
      class="editor-input"
      @keydown.enter="stopEditing"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'

const props = defineProps({
  params: Object
})

const value = ref('')
const inputRef = ref(null)

onMounted(() => {
  value.value = props.params.value
  nextTick(() => {
    inputRef.value?.focus()
  })
})

const getValue = () => {
  return value.value
}

const stopEditing = () => {
  props.params.stopEditing()
}

// AG Grid에 메서드 노출
defineExpose({
  getValue
})
</script>

<style scoped>
.col1-cell-editor {
  width: 100%;
  height: 100%;
  padding: 0;
  display: flex;
}

.editor-input {
  width: 100%;
  height: 100%;
  border: none;
  outline: none;
  background-color: #e0e0e0; /* 회색 배경 */
  padding: 0 5px;
  font-family: inherit;
  font-size: inherit;
}
</style>
