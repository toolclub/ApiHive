<template>
  <div class="response-headers">
    <slot />
  </div>
</template>

<script setup lang="ts"></script>

<style scoped>
.response-headers { flex: 1; overflow-y: auto; }
</style>
