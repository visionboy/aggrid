<template>
  <q-select
    ref="qSelectRef"
    v-bind="$attrs"
  >
    <template v-for="(_, slot) in $slots" #[slot]="scope">
      <slot :name="slot" v-bind="scope" />
    </template>
  </q-select>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const qSelectRef = ref(null)

const handleScroll = () => {
  if (!qSelectRef.value) return
  const el = qSelectRef.value.$el
  if (!el) return
  const rect = el.getBoundingClientRect()
  
  // 요소가 화면 영역을 벗어났는지 확인
  const isVisible =
    rect.bottom > 0 &&
    rect.top < (window.innerHeight || document.documentElement.clientHeight)
    
  if (!isVisible) {
    qSelectRef.value.hidePopup()
  }
}

onMounted(() => {
  // 캡처링 모드(true)로 리스너 등록하여 모든 스크롤 이벤트 감지
  window.addEventListener('scroll', handleScroll, true)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll, true)
})

// 필요한 경우 내부 메서드 노출
defineExpose({
  hidePopup: () => qSelectRef.value?.hidePopup(),
  showPopup: () => qSelectRef.value?.showPopup(),
  focus: () => qSelectRef.value?.focus()
})
</script>
