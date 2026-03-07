<template>
  <div class="request-params">
    <KeyValueEditor v-model="params" keyPlaceholder="Param" valuePlaceholder="Value" showDesc />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { KeyValuePair } from '@apihive/core'
import KeyValueEditor from '../common/KeyValueEditor.vue'

const props = defineProps<{ modelValue: KeyValuePair[] }>()
const emit = defineEmits<{ 'update:modelValue': [v: KeyValuePair[]] }>()
const params = computed({ get: () => props.modelValue, set: v => emit('update:modelValue', v) })
</script>

<style scoped>
.request-params { padding: 8px; }
</style>
