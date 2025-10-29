<script setup lang="ts">
import { ref, computed } from "vue";
import type { SavedKey } from "../types/weather";
import { useWeather } from "../composables/useWeather";

// Allows us to test if input corresponds to a real location
const { fetchForecast } = useWeather();

const props = defineProps<{ open?: boolean }>();
const emit = defineEmits<{
  (e: "close"): void;
  (e: "added", key: SavedKey): void;
}>();

// Which search mode is selected
type Mode = "city" | "zip" | "geo";
const mode = ref<Mode>("city");

// Input fields
const city = ref("");
const country = ref("LT");
const zip = ref("");
const lat = ref("");
const lon = ref("");

// Validation patterns
const cityRe = /^[A-Za-zÀ-ž.'\-\s]+$/;     // letters + spaces + .-'
const ccRe = /^[A-Za-z]{2}$/;              // 2-letter country code
const zipRe = /^[A-Za-z0-9][A-Za-z0-9\s\-]{1,10}$/; // flexible global postal code

function isFiniteNum(v: string) {
  const n = Number(v);
  return Number.isFinite(n);
}

// Return error message string OR null if valid
const error = computed<string | null>(() => {
  if (mode.value === "city") {
    const c = city.value.trim();
    const cc = country.value.trim();
    if (!c) return "City is required.";
    if (!cityRe.test(c)) return "City may contain only letters, spaces, and .-'";
    if (cc && !ccRe.test(cc)) return "Country code must be 2 letters (e.g., LT).";
    return null;
  }

  if (mode.value === "zip") {
    const z = zip.value.trim();
    const cc = country.value.trim();
    if (!z) return "ZIP/Postal code is required.";
    if (!zipRe.test(z)) return "ZIP may contain letters, numbers, spaces or hyphens.";
    if (cc && !ccRe.test(cc)) return "Country code must be 2 letters (e.g., US).";
    return null;
  }

  // Coordinates
  const la = lat.value.trim();
  const lo = lon.value.trim();
  if (!la || !lo) return "Latitude and longitude are required.";
  if (!isFiniteNum(la) || !isFiniteNum(lo)) return "Coordinates must be numeric.";
  const nlat = Number(la);
  const nlon = Number(lo);
  if (nlat < -90 || nlat > 90) return "Latitude must be between -90 and 90.";
  if (nlon < -180 || nlon > 180) return "Longitude must be between -180 and 180.";
  return null;
});

const valid = computed(() => error.value === null);

// When user clicks "Add"
async function submit() {
  if (!valid.value) return;

  let key: SavedKey;

  if (mode.value === "city") {
    key = {
      type: "city",
      city: city.value.trim(),
      country: country.value.trim() || undefined,
    };
  } else if (mode.value === "zip") {
    key = {
      type: "zip",
      zip: zip.value.trim(),
      country: country.value.trim() || undefined,
    };
  } else {
    key = {
      type: "geo",
      lat: Number(lat.value.trim()),
      lon: Number(lon.value.trim()),
    };
  }

  //Test with API before saving, prevents 404 spam + garbage stored
  const check = await fetchForecast(key);
  if (!check) {
    alert("No weather found for that input. Please verify spelling / location.");
    return;
  }

  // Save and close
  emit("added", key);

  // Reset fields
  city.value = "";
  country.value = "LT";
  zip.value = "";
  lat.value = "";
  lon.value = "";
}
</script>

<template>
  <div class="modal" :class="{ 'is-active': !!props.open }">
    <div class="modal-background" @click="emit('close')"></div>

    <div class="modal-card" style="max-width: 560px;">
      <header class="modal-card-head">
        <p class="modal-card-title">Add Forecast</p>
        <button class="delete" aria-label="close" @click="emit('close')"></button>
      </header>

      <section class="modal-card-body">
        <!-- Mode selector -->
        <div class="field">
          <label class="label">Search Mode</label>
          <div class="select is-fullwidth">
            <select v-model="mode">
              <option value="city">City</option>
              <option value="zip">ZIP / Postal Code</option>
              <option value="geo">Coordinates</option>
            </select>
          </div>
        </div>

        <!-- City -->
        <div v-if="mode === 'city'">
          <div class="field">
            <label class="label">City</label>
            <input class="input" v-model="city" placeholder="e.g. Kaunas" />
          </div>
          <div class="field">
            <label class="label">Country (Optional)</label>
            <input class="input" v-model="country" placeholder="e.g. LT" />
          </div>
        </div>

        <!-- ZIP -->
        <div v-else-if="mode === 'zip'">
          <div class="field">
            <label class="label">ZIP / Postal Code</label>
            <input class="input" v-model="zip" placeholder="e.g. 97221 or SW1A 1AA" />
          </div>
          <div class="field">
            <label class="label">Country (Optional)</label>
            <input class="input" v-model="country" placeholder="e.g. US or GB" />
          </div>
        </div>

        <!-- Coordinates -->
        <div v-else>
          <div class="field">
            <label class="label">Latitude</label>
            <input class="input" v-model="lat" placeholder="e.g. 54.6872" />
          </div>
          <div class="field">
            <label class="label">Longitude</label>
            <input class="input" v-model="lon" placeholder="e.g. 25.2797" />
          </div>
        </div>

        <!-- Inline validation message -->
        <p v-if="error" class="help is-danger mt-2">{{ error }}</p>
      </section>

      <footer class="modal-card-foot">
        <button class="button" @click="emit('close')">Cancel</button>
        <button class="button is-primary" :disabled="!valid" @click="submit">Add</button>
      </footer>
    </div>
  </div>
</template>
