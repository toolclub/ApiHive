<template>
  <div class="response-body">
    <slot />
  </div>
</template>

<script setup lang="ts"></script>

<style scoped>
.response-body { flex: 1; overflow-y: auto; }
</style>
