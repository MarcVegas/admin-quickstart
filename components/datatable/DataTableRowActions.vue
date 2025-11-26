<script setup lang="ts">
import type { Row } from '@tanstack/vue-table'
import type { Task } from '@/assets/data/schema'
import type { MenuItem } from '@/stores/types'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { computed } from 'vue'
import { Ellipsis } from 'lucide-vue-next'

import { labels } from '@/assets/data/data'
import { taskSchema } from '@/assets/data/schema'

interface DataTableRowActionsProps<TData> {
  row: Row<TData>
  menuItems?: MenuItem[]
}

const props = defineProps<DataTableRowActionsProps<any>>()
const emit = defineEmits<{
  (e: 'action', value: { action: string, row: any }): void
}>()

const handleAction = (action: string) => {
  emit('action', { action, row: props.row.original })
}

// Helper function to get URL from menu item
const getMenuItemUrl = (item: MenuItem) => {
  if (!item.url) return null
  return typeof item.url === 'function' ? item.url(props.row.original) : item.url
}
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button
        variant="ghost"
        class="flex h-8 w-8 p-0 data-[state=open]:bg-muted"
      >
        <Ellipsis class="h-4 w-4" />
        <span class="sr-only">Open menu</span>
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" class="w-[160px]">
      <template v-if="menuItems && menuItems.length">
        <template v-for="(item, index) in menuItems" :key="index">
          <template v-if="!item.separator">
            <!-- Use NuxtLink when url is provided -->
            <NuxtLink
              v-if="getMenuItemUrl(item)"
              :to="getMenuItemUrl(item)!"
              class="block"
            >
              <DropdownMenuItem>
                {{ item.label }}
                <DropdownMenuShortcut v-if="item.shortcut">{{ item.shortcut }}</DropdownMenuShortcut>
              </DropdownMenuItem>
            </NuxtLink>
            <!-- Use click handler when no url -->
            <DropdownMenuItem
              v-else
              @click="handleAction(item.value)"
            >
              {{ item.label }}
              <DropdownMenuShortcut v-if="item.shortcut">{{ item.shortcut }}</DropdownMenuShortcut>
            </DropdownMenuItem>
          </template>
          <DropdownMenuSeparator v-else />
        </template>
      </template>
      <template v-else>
        <DropdownMenuItem @click="handleAction('view')">View</DropdownMenuItem>
        <DropdownMenuItem @click="handleAction('edit')">Edit</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem @click="handleAction('delete')">
          Delete
          <DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
        </DropdownMenuItem>
      </template>
    </DropdownMenuContent>
  </DropdownMenu>
</template>