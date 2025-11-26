import type { ColumnDef } from '@tanstack/vue-table'
import { h } from 'vue'
import { Checkbox } from '@/components/ui/checkbox'
import DataTableColumnHeader from './DataTableColumnHeader.vue'
import DataTableRowActions from './DataTableRowActions.vue'
interface BaseDataModel {
  id: number | string
  [key: string]: any
}

/**
 * Helper function to get nested object values using dot notation
 * @param obj The object to get value from
 * @param path The path to the value (e.g., 'department.name')
 * @returns The value at the path or null if not found
 */
export function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, key) => {
    return current && current[key] !== undefined ? current[key] : null
  }, obj)
}

/**
 * Creates a basic column definition for a given field
 * @param accessorKey The key to access the field in the data model
 * @param header The header text for the column
 * @param options Additional options for the column
 * @returns A column definition
 */
export function createColumn<TData extends BaseDataModel>(
  accessorKey: keyof TData | string,
  header: string,
  options: {
    enableSorting?: boolean
    enableHiding?: boolean
    cell?: (row: any) => any
    filterFn?: (row: any, id: string, value: any) => boolean
  } = {}
): ColumnDef<TData> {
  return {
    accessorKey: accessorKey as string,
    //@ts-expect-error
    header: ({ column }) => h(DataTableColumnHeader, { column, title: header }),
    cell: options.cell || (({ row }) => h('div', {}, row.getValue(accessorKey as string))),
    enableSorting: options.enableSorting !== false,
    enableHiding: options.enableHiding !== false,
    filterFn: options.filterFn,
  }
}

/**
 * Creates a select column definition
 * @returns A column definition for row selection
 */
export function createSelectColumn<TData extends BaseDataModel>(): ColumnDef<TData> {
  return {
    id: 'select',
    header: ({ table }) => h(Checkbox, {
      'modelValue': table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate'),
      'onUpdate:modelValue': value => table.toggleAllPageRowsSelected(!!value),
      'ariaLabel': 'Select all',
      'class': 'translate-y-0.5',
    }),
    cell: ({ row }) => h(Checkbox, { 
      'modelValue': row.getIsSelected(), 
      'onUpdate:modelValue': value => row.toggleSelected(!!value), 
      'ariaLabel': 'Select row', 
      'class': 'translate-y-0.5' 
    }),
    enableSorting: false,
    enableHiding: false,
  }
}

/**
 * Creates an actions column definition
 * @returns A column definition for row actions
 */
export function createActionsColumn<TData extends BaseDataModel>(): ColumnDef<TData> {
  return {
    id: 'actions',
    cell: ({ row }) => h(DataTableRowActions, { row }),
  }
}

/**
 * Creates column definitions for a data model
 * @param model The data model to create columns for
 * @param options Options for customizing the columns
 * @returns An array of column definitions
 */
export function createColumns<TData extends BaseDataModel>(
  sampleData: TData,
  options: {
    excludeFields?: string[]
    includeActions?: boolean
    fieldOptions?: Partial<Record<string, {
      header?: string
      enableSorting?: boolean
      enableHiding?: boolean
      cell?: (row: any) => any
      filterFn?: (row: any, id: string, value: any) => boolean
      filterValueAccessor?: (row: any, id: string) => any
    }>>
  } = {}
): ColumnDef<TData>[] {
  const { excludeFields = [], includeActions = true, fieldOptions = {} } = options

  // Create select column
  const selectColumn = createSelectColumn<TData>()

  // Create data columns
  const dataColumns: ColumnDef<TData>[] = Object.entries(sampleData)
    .filter(([key]) => !excludeFields.includes(key))
    .map(([key, value]) => {
      const fieldOption = fieldOptions[key as keyof TData] || {}
      
      return {
        accessorKey: key,
        header: ({ column }) => h(DataTableColumnHeader, {
          column,
          title: fieldOption.header || key.charAt(0).toUpperCase() + key.slice(1)
        }),
        cell: fieldOption.cell || (({ row }) => {
          const value = getNestedValue(row.original, key)
          return h('div', { class: 'max-w-[500px] truncate' }, value?.toString() || '')
        }),
        enableSorting: fieldOption.enableSorting ?? true,
        enableHiding: fieldOption.enableHiding ?? true,
        filterFn: fieldOption.filterFn || ((row, id, value) => {
          // Use custom filter value accessor if provided (for nested objects)
          const rowValue = fieldOption.filterValueAccessor
            ? fieldOption.filterValueAccessor(row.original, id)
            : getNestedValue(row.original, id)

          if (Array.isArray(value)) {
            return value.includes(rowValue)
          }
          return rowValue?.toString().toLowerCase().includes(value?.toString().toLowerCase())
        })
      }
    })

  // Conditionally create actions column
  const columns = [selectColumn, ...dataColumns]

  if (includeActions) {
    const actionsColumn = createActionsColumn<TData>()
    columns.push(actionsColumn)
  }

  return columns
} 