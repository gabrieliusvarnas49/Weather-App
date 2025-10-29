import { ref } from "vue";

export type ToastType = "success" | "error" | "info";
export interface Toast { id: number; type: ToastType; message: string; }

const toasts = ref<Toast[]>([]);
let nextId = 1;

export function useToasts() {
  function push(message: string, type: ToastType = "info", ttl = 3000) {
    const id = nextId++;
    toasts.value.push({ id, type, message });
    setTimeout(() => remove(id), ttl);
  }
  function remove(id: number) {
    toasts.value = toasts.value.filter(t => t.id !== id);
  }
  return { toasts, push, remove };
}
