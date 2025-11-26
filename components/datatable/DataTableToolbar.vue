<script setup lang="ts">
import type { Table } from '@tanstack/vue-table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { computed } from 'vue'
import { X } from 'lucide-vue-next'
import DataTableFacetedFilter from './DataTableFacetedFilter.vue'
import DataTableViewOptions from './DataTableViewOptions.vue'
import DataTableDateFilter from './DataTableDateFilter.vue'

// Generic type for any data model
type DataModel = Record<string, any>

interface DateFilterConfig {
  column: string // The column name to filter
  title?: string // Display title for the filter
  mode?: 'single' | 'range' // Single date or date range picker
}

interface DataTableToolbarProps<TData extends DataModel> {
  table: Table<TData>
  facetedFilterColumns?: string[] // Columns that can be filtered using faceted filter
  viewOptionsColumns?: string[] // Columns that can be toggled in view options
  // Optional props for customization
  searchColumn?: string // Column to use for search (defaults to 'title')
  searchColumns?: string[] // Multiple columns to use for search (will search across all)
  searchPlaceholder?: string // Placeholder text for search input
  filterOptions?: Record<string, { label: string; value: string; icon?: any }[]> // Options for faceted filters
  globalSearchValue?: string // Global search value for multi-column search
  dateFilter?: DateFilterConfig // Date filter configuration
}

const props = withDefaults(defineProps<DataTableToolbarProps<any>>(), {
  searchColumn: 'title',
  searchPlaceholder: 'Filter...',
  filterOptions: () => ({})
})

const emit = defineEmits<{
  (e: 'update:globalSearchValue', value: string): void
}>()

const isFiltered = computed(() => {
  const hasColumnFilters = props.table.getState().columnFilters.length > 0
  const hasGlobalSearch = props.searchColumns && props.searchColumns.length > 0 && props.globalSearchValue && props.globalSearchValue.length > 0
  return hasColumnFilters || hasGlobalSearch
})

// Get the search columns for multiple column search
const searchColumns = computed(() => {
  if (props.searchColumns && props.searchColumns.length > 0) {
    return props.searchColumns.map(columnId => props.table.getColumn(columnId)).filter(Boolean)
  }
  return [props.table.getColumn(props.searchColumn)].filter(Boolean)
})

// Get current search value
const currentSearchValue = computed(() => {
  if (props.searchColumns && props.searchColumns.length > 0) {
    // For multiple columns, use the global search value
    return props.globalSearchValue ?? ''
  }
  const searchColumn = props.table.getColumn(props.searchColumn)
  return (searchColumn?.getFilterValue() as string) ?? ''
})

// Handle search input change
const handleSearchChange = (event: Event) => {
  const value = (event.target as HTMLInputElement).value

  if (props.searchColumns && props.searchColumns.length > 0) {
    // For multi-column search, emit the global search value
    emit('update:globalSearchValue', value)
  } else {
    // Apply filter to single column (existing behavior)
    const searchColumn = props.table.getColumn(props.searchColumn)
    searchColumn?.setFilterValue(value)
  }
}

// Handle reset functionality
const handleReset = () => {
  // Reset column filters
  props.table.resetColumnFilters()

  // Reset global search if using multi-column search
  if (props.searchColumns && props.searchColumns.length > 0) {
    emit('update:globalSearchValue', '')
  }
}

// Get columns that should have faceted filters
const facetedFilterColumns = computed(() => {
  if (!props.facetedFilterColumns || props.facetedFilterColumns.length === 0) {
    return []
  }

  return props.facetedFilterColumns.map(columnId => {
    const column = props.table.getColumn(columnId)
    if (!column) return null

    const options = props.filterOptions[columnId] || []

    return {
      column,
      title: columnId.charAt(0).toUpperCase() + columnId.slice(1),
      options
    }
  }).filter((item): item is NonNullable<typeof item> => item !== null)
})

// Get date filter column
const dateFilterColumn = computed(() => {
  if (!props.dateFilter) return null

  const column = props.table.getColumn(props.dateFilter.column)
  if (!column) return null

  return {
    column,
    title: props.dateFilter.title || 'Date',
    mode: props.dateFilter.mode || 'single'
  }
})
</script>

<template>
  <div class="flex items-center justify-between">
    <div class="flex flex-1 items-center space-x-2">
      <Input
        :placeholder="searchPlaceholder"
        :model-value="currentSearchValue"
        class="h-8 w-[150px] lg:w-[250px]"
        @input="handleSearchChange"
      />
      
      <template v-for="filter in facetedFilterColumns" :key="filter.column.id">
        <DataTableFacetedFilter
          :column="filter.column"
          :title="filter.title"
          :options="filter.options"
        />
      </template>

      <DataTableDateFilter
        v-if="dateFilterColumn"
        :column="dateFilterColumn.column"
        :title="dateFilterColumn.title"
        :mode="dateFilterColumn.mode"
      />

      <Button
        v-if="isFiltered"
        variant="ghost"
        class="h-8 px-2 lg:px-3"
        @click="handleReset"
      >
        Reset
        <X class="ml-2 h-4 w-4" />
      </Button>
    </div>
    <DataTableViewOptions 
      :table="table" 
      :view-options-columns="viewOptionsColumns" 
    />
  </div>
</template>