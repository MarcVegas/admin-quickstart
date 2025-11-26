<script setup lang="ts">
import type { Table } from '@tanstack/vue-table'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import { computed } from 'vue'
import { Settings2 } from 'lucide-vue-next'

// Generic type for any data model
type DataModel = Record<string, any>

interface DataTableViewOptionsProps<TData extends DataModel> {
  table: Table<TData>
  viewOptionsColumns?: string[] // Columns that can be toggled in view options
}

const props = defineProps<DataTableViewOptionsProps<any>>()

// Get columns that should be shown in view options
const columns = computed(() => {
  const allColumns = props.table.getAllColumns()
    .filter(column => typeof column.accessorFn !== 'undefined' && column.getCanHide())
  
  // If viewOptionsColumns is provided, filter columns based on it
  if (props.viewOptionsColumns && props.viewOptionsColumns.length > 0) {
    return allColumns.filter(column => 
      props.viewOptionsColumns?.includes(column.id as string)
    )
  }
  
  return allColumns
})
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button
        variant="outline"
        size="sm"
        class="ml-auto hidden h-8 lg:flex"
      >
        <Settings2 class="mr-2 h-4 w-4" />
        View
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" class="w-[150px]">
      <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
      <DropdownMenuSeparator />

      <DropdownMenuCheckboxItem
        v-for="column in columns"
        :key="column.id"
        class="capitalize"
        :model-value="column.getIsVisible()"
        @update:model-value="(value) => column.toggleVisibility(!!value)"
      >
        {{ column.id }}
      </DropdownMenuCheckboxItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>