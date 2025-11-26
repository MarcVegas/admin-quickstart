<script setup lang="ts">
import type {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
} from '@tanstack/vue-table'
import type { Task } from '@/assets/data/schema'
import type { MenuItem } from '@/stores/types'

import { valueUpdater } from '~/lib/utils'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  FlexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useVueTable,
} from '@tanstack/vue-table'
import { ref, computed } from 'vue'
import DataTablePagination from './DataTablePagination.vue'
import DataTableToolbar from './DataTableToolbar.vue'
import DataTableRowActions from './DataTableRowActions.vue'

// Generic type for any data model
type DataModel = Record<string, any>

interface DateFilterConfig {
  column: string // The column name to filter
  title?: string // Display title for the filter
  mode?: 'single' | 'range' // Single date or date range picker
}

interface DataTableProps<TData extends DataModel> {
  columns: ColumnDef<TData, any>[]
  data: TData[]
  // New props for customization
  excludedColumns?: string[] // Columns to exclude from rendering
  facetedFilterColumns?: string[] // Columns that can be filtered using faceted filter
  viewOptionsColumns?: string[] // Columns that can be toggled in view options
  filterOptions?: Record<string, { label: string; value: string; icon?: any }[]> // Options for faceted filters
  searchColumn?: string // Column to use for search
  searchColumns?: string[] // Multiple columns to use for search (will search across all)
  searchPlaceholder?: string // Placeholder text for search input
  menuItems?: MenuItem[] // Menu items for row actions
  dateFilter?: DateFilterConfig // Date filter configuration
}

const props = defineProps<DataTableProps<any>>()
const emit = defineEmits<{
  (e: 'action', value: { action: string, row: any }): void
  (e: 'update:filteredData', value: any[]): void
  (e: 'update:activeFilters', value: Record<string, any>): void
  (e: 'update:rowSelection', value: Record<string, boolean>): void
}>()

const sorting = ref<SortingState>([])
const columnFilters = ref<ColumnFiltersState>([])
const columnVisibility = ref<VisibilityState>({})
const rowSelection = ref({})
const globalSearchValue = ref('')

// Process columns based on excludedColumns prop
const processedColumns = computed(() => {
  if (!props.excludedColumns || props.excludedColumns.length === 0) {
    return props.columns
  }

  return props.columns.filter(column => {
    // Always include the select and actions columns
    if (column.id === 'select' || column.id === 'actions') {
      return true
    }

    // Check if the column should be excluded
    return !props.excludedColumns?.includes(column.id as string)
  })
})

// Filter data for multi-column search
const filteredData = computed(() => {
  if (!globalSearchValue.value || !props.searchColumns || props.searchColumns.length === 0) {
    return props.data
  }

  const searchValue = globalSearchValue.value.toLowerCase()

  return props.data.filter(row => {
    // Check if the search value exists in ANY of the specified columns
    return props.searchColumns!.some(columnId => {
      const value = row[columnId]
      return value && value.toString().toLowerCase().includes(searchValue)
    })
  })
})

const table = useVueTable({
  get data() {
    // Use filtered data when using multi-column search
    return (props.searchColumns && props.searchColumns.length > 0)
      ? filteredData.value
      : props.data
  },
  get columns() {
    // Add menuItems to the actions column
    return processedColumns.value.map(column => {
      if (column.id === 'actions') {
        return {
          ...column,
          //@ts-expect-error
          cell: ({ row }) => h(DataTableRowActions, {
            row,
            menuItems: props.menuItems
          })
        }
      }
      return column
    })
  },
  state: {
    get sorting() { return sorting.value },
    get columnFilters() { return columnFilters.value },
    get columnVisibility() { return columnVisibility.value },
    get rowSelection() { return rowSelection.value },
  },
  enableRowSelection: true,
  onSortingChange: updaterOrValue => valueUpdater(updaterOrValue, sorting),
  onColumnFiltersChange: updaterOrValue => valueUpdater(updaterOrValue, columnFilters),
  onColumnVisibilityChange: updaterOrValue => valueUpdater(updaterOrValue, columnVisibility),
  onRowSelectionChange: updaterOrValue => valueUpdater(updaterOrValue, rowSelection),
  getCoreRowModel: getCoreRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getFacetedRowModel: getFacetedRowModel(),
  getFacetedUniqueValues: getFacetedUniqueValues(),
})

const handleAction = (value: { action: string, row: any }) => {
  emit('action', value)
}

// Watch for changes in filtered data and emit
watch(() => table.getFilteredRowModel().rows, (rows) => {
  const filteredData = rows.map(row => row.original)
  emit('update:filteredData', filteredData)
}, { immediate: true, deep: true })

// Watch for changes in column filters and emit active filters
watch(columnFilters, (filters) => {
  const activeFilters: Record<string, any> = {}
  filters.forEach(filter => {
    activeFilters[filter.id] = filter.value
  })
  emit('update:activeFilters', activeFilters)
}, { immediate: true, deep: true })

// Watch for changes in row selection and emit
watch(rowSelection, (selection) => {
  emit('update:rowSelection', selection)
}, { immediate: true, deep: true })
</script>

<template>
  <div class="space-y-4">
    <DataTableToolbar
      :table="table"
      :faceted-filter-columns="facetedFilterColumns"
      :view-options-columns="viewOptionsColumns"
      :filter-options="filterOptions"
      :search-column="searchColumn"
      :search-columns="searchColumns"
      :search-placeholder="searchPlaceholder"
      :global-search-value="globalSearchValue"
      :date-filter="dateFilter"
      @update:global-search-value="globalSearchValue = $event"
    />
    <div class="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
            <TableHead v-for="header in headerGroup.headers" :key="header.id">
              <FlexRender v-if="!header.isPlaceholder" :render="header.column.columnDef.header" :props="header.getContext()" />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="table.getRowModel().rows?.length">
            <TableRow
              v-for="row in table.getRowModel().rows"
              :key="row.id"
              :data-state="row.getIsSelected() && 'selected'"
            >
              <TableCell v-for="cell in row.getVisibleCells()" :key="cell.id">
                <FlexRender 
                  :render="cell.column.columnDef.cell" 
                  :props="{
                    ...cell.getContext(),
                    menuItems: cell.column.id === 'actions' ? menuItems : undefined,
                    onAction: handleAction
                  }" 
                />
              </TableCell>
            </TableRow>
          </template>

          <TableRow v-else>
            <TableCell
              :colspan="processedColumns.length"
              class="h-24 text-center"
            >
              No results.
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <DataTablePagination :table="table" />
  </div>
</template>