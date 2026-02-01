<template>
  <div class="col2-cell-editor">
    <div class="input-container">
      <input
        ref="inputRef"
        v-model="value"
        class="editor-input"
        @keydown.enter="stopEditing"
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

const openSearchModal = () => {
  // context의 메서드 호출
  if (props.params.context && props.params.context.openSearchModal) {
    // node id 전달
    props.params.context.openSearchModal(props.params.node.id, (selectedValue) => {
      value.value = selectedValue
      // 값을 받은 후 편집 종료? 아니면 계속 편집? -> 요구사항: "값을 넣어줌"
      // 보통 자동 완성 후에는 편집이 유지되거나 종료됨. 일단 값 넣고 유지.
      // input 포커스 재설정
      nextTick(() => inputRef.value?.focus())
    })
  }
}

// AG Grid에 메서드 노출
defineExpose({
  getValue
})
</script>

<style scoped>
.col2-cell-editor {
  width: 100%;
  height: 100%;
  padding: 0;
}

.input-container {
  display: flex;
  align-items: center;
  width: 100%;
  height: 100%;
  background-color: #e0e0e0; /* 회색 배경 */
}

.editor-input {
  flex: 1;
  height: 100%;
  border: none;
  outline: none;
  background-color: transparent;
  padding: 0 5px;
  font-family: inherit;
  font-size: inherit;
  min-width: 0; /* Flexbox text overflow issue fix */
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
