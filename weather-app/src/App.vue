<script setup lang="ts">
import { ref } from "vue";
import ForecastList from "./components/ForecastList.vue";
import AddForecastModal from "./components/AddForecastModal.vue";
import Toasts from "./components/toasts.vue";
import { useStorage } from "./composables/useStorage";
import { useToasts } from "./composables/useToast";
import type { SavedKey } from "./types/weather";

const showAddModal = ref(false);
const { addKey } = useStorage();
const { push } = useToasts();

function onAdded(key: SavedKey) {
  addKey(key);
  push("Forecast added!", "success");
  showAddModal.value = false;
}
</script>

<template>
  <section class="section">
    <div class="container">
      <div class="level">
        <h1 class="title level-left">Weather Dashboard</h1>
        <div class="level-right">
          <button class="button is-primary" @click="showAddModal = true">
            + Add Forecast
          </button>
        </div>
      </div>

      <ForecastList />
    </div>
  </section>

  <Toasts />

  <AddForecastModal
    :open="showAddModal"
    @close="showAddModal = false"
    @added="onAdded"
  />
</template>

<style>
body {
  background-color: #f8f8f8;
  font-family: "Inter", sans-serif;
}
.section {
  padding: 2rem 1rem;
}
</style>
