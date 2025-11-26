<script setup lang="ts">
import { ref, computed } from 'vue'
import { Check } from 'lucide-vue-next'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface Props {
  modelValue?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: 'bg-blue-500',
  disabled: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const open = ref(false)

// 20 carefully selected color swatches for education/school themes
// Now storing as Tailwind class names for direct use in templates
const colors = [
  { name: 'Blue', value: 'bg-blue-500', hexPreview: '#3B82F6' },
  { name: 'Sky Blue', value: 'bg-sky-500', hexPreview: '#0EA5E9' },
  { name: 'Indigo', value: 'bg-indigo-500', hexPreview: '#6366F1' },
  { name: 'Purple', value: 'bg-purple-500', hexPreview: '#A855F7' },
  { name: 'Pink', value: 'bg-pink-500', hexPreview: '#EC4899' },
  { name: 'Red', value: 'bg-red-500', hexPreview: '#EF4444' },
  { name: 'Orange', value: 'bg-orange-500', hexPreview: '#F97316' },
  { name: 'Amber', value: 'bg-amber-500', hexPreview: '#F59E0B' },
  { name: 'Yellow', value: 'bg-yellow-500', hexPreview: '#EAB308' },
  { name: 'Lime', value: 'bg-lime-500', hexPreview: '#84CC16' },
  { name: 'Green', value: 'bg-green-500', hexPreview: '#22C55E' },
  { name: 'Emerald', value: 'bg-emerald-500', hexPreview: '#10B981' },
  { name: 'Teal', value: 'bg-teal-500', hexPreview: '#14B8A6' },
  { name: 'Cyan', value: 'bg-cyan-500', hexPreview: '#06B6D4' },
  { name: 'Navy', value: 'bg-blue-800', hexPreview: '#1E40AF' },
  { name: 'Violet', value: 'bg-violet-500', hexPreview: '#8B5CF6' },
  { name: 'Fuchsia', value: 'bg-fuchsia-500', hexPreview: '#D946EF' },
  { name: 'Rose', value: 'bg-rose-500', hexPreview: '#F43F5E' },
  { name: 'Gray', value: 'bg-gray-500', hexPreview: '#6B7280' },
  { name: 'Slate', value: 'bg-slate-500', hexPreview: '#64748B' }
]

const selectedColor = computed({
  get: () => props.modelValue,
  set: (value: string) => emit('update:modelValue', value)
})

function selectColor(color: string) {
  selectedColor.value = color
  open.value = false
}

const selectedColorName = computed(() => {
  const color = colors.find(c => c.value === selectedColor.value)
  return color?.name || 'Select Color'
})

const selectedColorHex = computed(() => {
  const color = colors.find(c => c.value === selectedColor.value)
  return color?.hexPreview || '#3B82F6'
})
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <Button
        variant="outline"
        role="combobox"
        :aria-expanded="open"
        :disabled="disabled"
        class="w-full justify-between"
      >
        <div class="flex items-center gap-2">
          <div
            class="w-4 h-4 rounded border"
            :style="{ backgroundColor: selectedColorHex }"
          />
          <span>{{ selectedColorName }}</span>
        </div>
      </Button>
    </PopoverTrigger>
    <PopoverContent class="w-[280px] p-3">
      <div class="space-y-2">
        <h4 class="text-sm font-medium leading-none mb-3">Select Color</h4>
        <div class="grid grid-cols-5 gap-2">
          <button
            v-for="color in colors"
            :key="color.value"
            type="button"
            @click="selectColor(color.value)"
            :title="color.name"
            class="relative w-10 h-10 rounded border-2 transition-all hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
            :class="{
              'border-primary ring-2 ring-offset-2 ring-primary': selectedColor === color.value,
              'border-gray-300': selectedColor !== color.value
            }"
            :style="{ backgroundColor: color.hexPreview }"
          >
            <Check
              v-if="selectedColor === color.value"
              class="absolute inset-0 m-auto w-5 h-5 text-white drop-shadow-lg"
            />
          </button>
        </div>
      </div>
    </PopoverContent>
  </Popover>
</template>
