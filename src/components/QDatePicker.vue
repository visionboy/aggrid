<template>
  <div class="q-pa-sm" :style="{ maxWidth: width }">
    <q-input
      filled
      v-model="proxyDate"
      :label="label"
      mask="date"
      :class="{ 'cursor-pointer': clickInput }"
      readonly
    >
      <q-popup-proxy
        v-if="clickInput"
        ref="qDateProxy"
        cover
        transition-show="scale"
        transition-hide="scale"
      >
        <q-date v-model="proxyDate">
          <div class="row items-center justify-end">
            <q-btn v-close-popup label="닫기" color="primary" flat />
          </div>
        </q-date>
      </q-popup-proxy>

      <template v-slot:append>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy
            v-if="!clickInput"
            ref="qDateProxyIcon"
            cover
            transition-show="scale"
            transition-hide="scale"
          >
            <q-date v-model="proxyDate">
              <div class="row items-center justify-end">
                <q-btn v-close-popup label="닫기" color="primary" flat />
              </div>
            </q-date>
          </q-popup-proxy>
        </q-icon>
      </template>
    </q-input>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  modelValue: { type: String, required: true },
  label: { type: String, default: '날짜 선택' },
  width: { type: String, default: '300px' },
  clickInput: { type: Boolean, default: true }
})

const emit = defineEmits(['update:modelValue'])

const qDateProxy = ref(null)
const qDateProxyIcon = ref(null)

// ✅ 핵심: Computed Get/Set을 사용하여 v-model 에러 해결
const proxyDate = computed({
  get: () => props.modelValue,
  set: (value) => {
    emit('update:modelValue', value)
    // 값 변경 시 팝업 닫기
    qDateProxy.value?.hide()
    qDateProxyIcon.value?.hide()
  }
})
</script>
