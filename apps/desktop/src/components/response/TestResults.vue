<template>
  <div class="test-results">
    <slot />
  </div>
</template>

<script setup lang="ts"></script>

<style scoped>
.test-results { flex: 1; overflow-y: auto; }
</style>
