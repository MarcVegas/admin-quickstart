<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { cn } from "@/lib/utils"

const props = defineProps<{
  title: string
  selected?: boolean
  class?: HTMLAttributes["class"]
}>()
</script>

<template>
  <div
    :class="cn(
      'flex items-center justify-between px-4 py-3 rounded-lg border cursor-pointer transition-colors',
      'hover:bg-accent hover:border-primary/50',
      selected && 'bg-accent border-primary',
      props.class,
    )"
  >
    <span class="font-medium">{{ title }}</span>
    <div class="flex items-center gap-1">
      <slot name="actions" />
    </div>
  </div>
</template>
