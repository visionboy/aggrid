<template>
  <div class="type-cell-editor">
    <select
      ref="selectRef"
      v-model="value"
      class="editor-select"
      @change="stopEditing"
      @blur="stopEditing"
    >
      <option v-for="option in options" :key="option" :value="option">
        {{ option }}
      </option>
    </select>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'

const props = defineProps({
  params: Object
})

const value = ref('TP1')
const options = ['TP1', 'TP2']
const selectRef = ref(null)

onMounted(() => {
  value.value = props.params.value || 'TP1'
  nextTick(() => {
    selectRef.value?.focus()
  })
})

const getValue = () => {
  return value.value
}

const stopEditing = () => {
  // blur나 change 시 편집 종료
  // setTimeout을 사용하여 이벤트 처리 순서 보장
  setTimeout(() => {
    props.params.stopEditing()
  }, 0)
}

// AG Grid에 메서드 노출
defineExpose({
  getValue
})
</script>

<style scoped>
.type-cell-editor {
  width: 100%;
  height: 100%;
  padding: 0;
  display: flex;
}

.editor-select {
  width: 100%;
  height: 100%;
  border: none;
  outline: none;
  background-color: #e0e0e0;
  padding: 0 5px;
  font-family: inherit;
  font-size: inherit;
}
</style>
