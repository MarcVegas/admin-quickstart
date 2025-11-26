<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  BookOpen,
  GraduationCap,
  School,
  Library,
  Pencil,
  Calculator,
  Globe,
  FlaskConical,
  Lightbulb,
  Trophy,
  Award,
  Users,
  BookMarked,
  Atom,
  Palette,
  Music,
  HeartHandshake,
  Target,
  TrendingUp,
  CheckCircle
} from 'lucide-vue-next'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface Props {
  modelValue?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: 'BookOpen',
  disabled: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const open = ref(false)
const searchQuery = ref('')

// 20 education-related icons from Lucide
const icons = [
  { name: 'BookOpen', component: BookOpen, label: 'Book Open' },
  { name: 'GraduationCap', component: GraduationCap, label: 'Graduation' },
  { name: 'School', component: School, label: 'School' },
  { name: 'Library', component: Library, label: 'Library' },
  { name: 'Pencil', component: Pencil, label: 'Pencil' },
  { name: 'Calculator', component: Calculator, label: 'Calculator' },
  { name: 'Globe', component: Globe, label: 'Globe' },
  { name: 'FlaskConical', component: FlaskConical, label: 'Science' },
  { name: 'Lightbulb', component: Lightbulb, label: 'Ideas' },
  { name: 'Trophy', component: Trophy, label: 'Achievement' },
  { name: 'Award', component: Award, label: 'Award' },
  { name: 'Users', component: Users, label: 'Community' },
  { name: 'BookMarked', component: BookMarked, label: 'Bookmark' },
  { name: 'Atom', component: Atom, label: 'Atom' },
  { name: 'Palette', component: Palette, label: 'Arts' },
  { name: 'Music', component: Music, label: 'Music' },
  { name: 'HeartHandshake', component: HeartHandshake, label: 'Values' },
  { name: 'Target', component: Target, label: 'Goals' },
  { name: 'TrendingUp', component: TrendingUp, label: 'Growth' },
  { name: 'CheckCircle', component: CheckCircle, label: 'Success' }
]

const selectedIcon = computed({
  get: () => props.modelValue,
  set: (value: string) => emit('update:modelValue', value)
})

const filteredIcons = computed(() => {
  if (!searchQuery.value) return icons

  const query = searchQuery.value.toLowerCase()
  return icons.filter(icon =>
    icon.label.toLowerCase().includes(query) ||
    icon.name.toLowerCase().includes(query)
  )
})

function selectIcon(iconName: string) {
  selectedIcon.value = iconName
  open.value = false
  searchQuery.value = ''
}

const selectedIconData = computed(() => {
  return icons.find(i => i.name === selectedIcon.value) || icons[0]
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
          <component :is="selectedIconData.component" class="w-4 h-4" />
          <span>{{ selectedIconData.label }}</span>
        </div>
      </Button>
    </PopoverTrigger>
    <PopoverContent class="w-[320px] p-3">
      <div class="space-y-3">
        <div>
          <h4 class="text-sm font-medium leading-none mb-2">Select Icon</h4>
          <Input
            v-model="searchQuery"
            placeholder="Search icons..."
            class="h-8"
          />
        </div>

        <div class="grid grid-cols-5 gap-2 max-h-[240px] overflow-y-auto">
          <button
            v-for="icon in filteredIcons"
            :key="icon.name"
            type="button"
            @click="selectIcon(icon.name)"
            :title="icon.label"
            class="flex items-center justify-center w-12 h-12 rounded border-2 transition-all hover:bg-accent hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
            :class="{
              'border-primary bg-accent': selectedIcon === icon.name,
              'border-gray-300': selectedIcon !== icon.name
            }"
          >
            <component :is="icon.component" class="w-5 h-5" />
          </button>
        </div>

        <div v-if="filteredIcons.length === 0" class="text-center text-sm text-muted-foreground py-4">
          No icons found
        </div>
      </div>
    </PopoverContent>
  </Popover>
</template>
