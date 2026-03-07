<template>
  <div class="request-auth">
    <div class="auth-type-row">
      <label>Auth Type</label>
      <select v-model="authType" class="auth-type-select">
        <option value="noauth">No Auth</option>
        <option value="bearer">Bearer Token</option>
        <option value="basic">Basic Auth</option>
        <option value="apikey">API Key</option>
        <option value="oauth2">OAuth 2.0</option>
        <option value="jwt">JWT Bearer</option>
      </select>
    </div>

    <div v-if="authType === 'bearer'" class="auth-fields">
      <label>Token</label>
      <input v-model="bearerToken" type="text" placeholder="Bearer token value" class="auth-input mono" />
    </div>

    <div v-if="authType === 'basic'" class="auth-fields">
      <div class="auth-row">
        <div class="auth-field">
          <label>Username</label>
          <input v-model="basicUsername" type="text" placeholder="Username" class="auth-input" />
        </div>
        <div class="auth-field">
          <label>Password</label>
          <input v-model="basicPassword" type="password" placeholder="Password" class="auth-input" />
        </div>
      </div>
    </div>

    <div v-if="authType === 'apikey'" class="auth-fields">
      <div class="auth-row">
        <div class="auth-field">
          <label>Key Name</label>
          <input v-model="apikeyKey" type="text" placeholder="X-API-Key" class="auth-input" />
        </div>
        <div class="auth-field">
          <label>Value</label>
          <input v-model="apikeyValue" type="text" placeholder="API key value" class="auth-input mono" />
        </div>
        <div class="auth-field auth-field-sm">
          <label>Add to</label>
          <select v-model="apikeyIn" class="auth-input">
            <option value="header">Header</option>
            <option value="query">Query</option>
          </select>
        </div>
      </div>
    </div>

    <div v-if="authType === 'noauth'" class="auth-notice">
      <p>This request does not use any authorization.</p>
    </div>

    <div v-if="authType === 'oauth2'" class="auth-notice">
      <p>OAuth 2.0 configuration. Enter your access token directly in the Bearer Token field for now.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { AuthConfig } from '@apihive/core'

const props = defineProps<{ modelValue: AuthConfig }>()
const emit = defineEmits<{ 'update:modelValue': [v: AuthConfig] }>()

const authType = computed({
  get: () => props.modelValue.type,
  set: (v) => emit('update:modelValue', { ...props.modelValue, type: v }),
})

const bearerToken = computed({
  get: () => props.modelValue.bearer?.token ?? '',
  set: (v) => emit('update:modelValue', { ...props.modelValue, bearer: { token: v } }),
})

const basicUsername = computed({
  get: () => props.modelValue.basic?.username ?? '',
  set: (v) => emit('update:modelValue', { ...props.modelValue, basic: { username: v, password: props.modelValue.basic?.password ?? '' } }),
})

const basicPassword = computed({
  get: () => props.modelValue.basic?.password ?? '',
  set: (v) => emit('update:modelValue', { ...props.modelValue, basic: { username: props.modelValue.basic?.username ?? '', password: v } }),
})

const apikeyKey = computed({
  get: () => props.modelValue.apikey?.key ?? '',
  set: (v) => emit('update:modelValue', { ...props.modelValue, apikey: { key: v, value: props.modelValue.apikey?.value ?? '', in: props.modelValue.apikey?.in ?? 'header' } }),
})
const apikeyValue = computed({
  get: () => props.modelValue.apikey?.value ?? '',
  set: (v) => emit('update:modelValue', { ...props.modelValue, apikey: { key: props.modelValue.apikey?.key ?? '', value: v, in: props.modelValue.apikey?.in ?? 'header' } }),
})
const apikeyIn = computed({
  get: () => props.modelValue.apikey?.in ?? 'header',
  set: (v) => emit('update:modelValue', { ...props.modelValue, apikey: { key: props.modelValue.apikey?.key ?? '', value: props.modelValue.apikey?.value ?? '', in: v } }),
})
</script>

<style scoped>
.request-auth { padding: 12px; display: flex; flex-direction: column; gap: 12px; }
.auth-type-row { display: flex; align-items: center; gap: 12px; }
.auth-type-select { padding: 6px 10px; background: var(--input-bg); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-size: var(--font-size-base); }
.auth-fields { display: flex; flex-direction: column; gap: 8px; }
.auth-row { display: flex; gap: 12px; }
.auth-field { display: flex; flex-direction: column; gap: 4px; flex: 1; }
.auth-field-sm { max-width: 120px; }
label { font-size: var(--font-size-xs); color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }
.auth-input { padding: 7px 10px; background: var(--input-bg); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-size: var(--font-size-base); width: 100%; }
.auth-notice { padding: 12px; background: var(--bg-surface0); border-radius: var(--radius); color: var(--text-muted); font-size: var(--font-size-sm); }
</style>
