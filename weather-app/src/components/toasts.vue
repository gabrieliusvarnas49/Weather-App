<script setup lang="ts">
import { useToasts } from "../composables/useToast";
const { toasts, remove } = useToasts();
</script>

<template>
  <div
    class="toasts"
    style="position: fixed; right: 1rem; bottom: 1rem; display: grid; gap: .5rem; z-index: 50;"
  >
    <article
      v-for="t in toasts"
      :key="t.id"
      class="notification"
      :class="{
        'is-success': t.type === 'success',
        'is-danger': t.type === 'error',
        'is-info': t.type === 'info'
      }"
    >
      <button class="delete" @click="remove(t.id)"></button>
      {{ t.message }}
    </article>
  </div>
</template>
