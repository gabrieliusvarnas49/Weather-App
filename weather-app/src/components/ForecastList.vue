<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useWeather } from "../composables/useWeather";
import { useStorage } from "../composables/useStorage";
import type { Forecast } from "../types/weather";
import Toasts from "../components/toasts.vue";
import { useToasts } from "../composables/useToast";

const { savedKeys, removeByKeyString } = useStorage();
const { fetchForecast } = useWeather();
const { push } = useToasts();

// local state
const forecasts = ref<Forecast[]>([]);
const search = ref("");
const page = ref(1);
const pageSize = 10;

// load forecasts based on stored keys
async function loadAll() {
  const out: Forecast[] = [];
  for (const key of savedKeys.value) {
    const fc = await fetchForecast(key);
    if (fc) out.push(fc);
    else push("Failed to fetch a forecast.", "error");
  }
  forecasts.value = out;
  if (page.value > totalPages.value) page.value = totalPages.value;
}

function removeByKey(key: string) {
  removeByKeyString(key);
  push("Forecast removed.", "info");
  loadAll();
}

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return forecasts.value;
  return forecasts.value.filter(f =>
    `${f.city}, ${f.country}`.toLowerCase().includes(q)
  );
});

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filtered.value.length / pageSize))
);

const paginated = computed(() => {
  const start = (page.value - 1) * pageSize;
  return filtered.value.slice(start, start + pageSize);
});

watch(savedKeys, loadAll, { deep: true });

onMounted(() => {
  loadAll();
  const id = setInterval(loadAll, 60000);
});
</script>

<template>
  <Toasts />

  <!-- Search -->
  <div class="field mb-4">
    <div class="control">
      <input
        v-model="search"
        class="input"
        type="text"
        placeholder="Search (city, country)…"
      />
    </div>
  </div>

  <!-- Empty state -->
  <div v-if="!forecasts.length" class="notification is-light">
    No forecasts yet. Click <em>+ Add forecast</em> to get started.
  </div>

  <!-- Table -->
  <table v-else class="table is-fullwidth is-hoverable">
    <thead>
      <tr>
        <th>City</th>
        <th>Weather</th>
        <th>Temp (°C)</th>
        <th>Humidity</th>
        <th>Wind</th>
        <th>Pressure</th>
        <th>Sunrise</th>
        <th>Sunset</th>
        <th></th>
      </tr>
    </thead>

    <tbody>
      <tr v-for="f in paginated" :key="f.key">
        <td>{{ f.city }}, {{ f.country }}</td>

        <td>
          <template v-if="f.icon">
            <img
              :src="`https://openweathermap.org/img/wn/${f.icon}@2x.png`"
              :alt="f.desc"
              width="50"
              height="50"
            />
            <div class="is-size-7">{{ f.desc }}</div>
          </template>

          <template v-else>
            <div class="is-size-7 has-text-grey">No icon available</div>
          </template>
        </td>

        <td>{{ f.temp }}</td>
        <td>{{ f.humidity }}%</td>
        <td>{{ f.wind }} m/s</td>
        <td>{{ f.pressure }} hPa</td>
        <td>{{ new Date(f.sunrise).toLocaleTimeString() }}</td>
        <td>{{ new Date(f.sunset).toLocaleTimeString() }}</td>

        <td class="has-text-right">
          <button class="button is-small is-danger" @click="removeByKey(f.key)">
            Remove
          </button>
        </td>
      </tr>
    </tbody>
  </table>

  <!-- Pagination -->
  <nav
    v-if="filtered.length > pageSize"
    class="pagination is-centered mt-4"
    role="navigation"
  >
    <button
      class="pagination-previous"
      :disabled="page <= 1"
      :class="{ 'is-disabled': page <= 1 }"
      @click="page--"
    >
      Prev
    </button>

    <button
      class="pagination-next"
      :disabled="page >= totalPages"
      :class="{ 'is-disabled': page >= totalPages }"
      @click="page++"
    >
      Next
    </button>

    <ul class="pagination-list">
      <li v-for="p in totalPages" :key="p">
        <button
          class="pagination-link"
          :class="{ 'is-current': p === page }"
          @click="page = p"
        >
          {{ p }}
        </button>
      </li>
    </ul>
  </nav>
</template>
