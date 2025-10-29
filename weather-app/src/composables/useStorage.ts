//class to manage forecast in local storage


import type { SavedKey } from "../types/weather";
import { ref } from "vue";

const LS_KEY = "weather.saved";

//read saved keys from local storage
function read(): SavedKey[] {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || "[]"); }
  catch { return []; }
}
function write(v: SavedKey[]) {
  localStorage.setItem(LS_KEY, JSON.stringify(v));
}

//reactive or saved keys 
const savedKeys = ref<SavedKey[]>(read());

//build a string key to be used across the app
function keyOf(saved: SavedKey): string {
  if (saved.type === "city") return `city:${saved.city},${saved.country ?? ""}`;
  if (saved.type === "zip")  return `zip:${saved.zip},${saved.country ?? ""}`;
  return `geo:${saved.lat},${saved.lon}`;
}

//use interior storage and create a deep copy of a key if it doesn't exist
export function useStorage() {
  function addKey(k: SavedKey) {
    if (!savedKeys.value.some(s => JSON.stringify(s) === JSON.stringify(k))) {
      savedKeys.value.push(k);
      write(savedKeys.value);
    }
  }

  //remove exact key match
  function removeKey(k: SavedKey) {
    savedKeys.value = savedKeys.value.filter(s => JSON.stringify(s) !== JSON.stringify(k));
    write(savedKeys.value);
  }

  //renive by sting key 
  function removeByKeyString(k: string) {
    savedKeys.value = savedKeys.value.filter(s => keyOf(s) !== k);
    write(savedKeys.value);
  }

  return { savedKeys, addKey, removeKey, removeByKeyString, keyOf };
}
