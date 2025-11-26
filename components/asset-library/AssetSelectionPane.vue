<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import DataTable from '~/components/datatable/DataTable.vue'
import { Button } from '@/components/ui/button'
import { ArrowRight, ArrowLeft, RotateCcw } from 'lucide-vue-next'
import { createColumns } from '~/components/datatable/utils'
import { Badge } from '@/components/ui/badge'
import { useStorageStore } from '@/stores/storage'
import { formatBytes, getTypeBadgeVariant, removeFileExtension, getFolderFromPath } from '@/utils/asset-library'
import { format } from 'date-fns'
import type { Asset } from '@prisma/client'

interface AssetRecord {
  id: number
  filename: string
  type: string
  size: number
  path: string
  createdAt: Date
}

interface Props {
  modelValue: AssetRecord[]
  allowedTypes?: 'any' | 'images' | 'videos' | 'pdf'
}

interface Emits {
  (e: 'update:modelValue', value: AssetRecord[]): void
}

const props = withDefaults(defineProps<Props>(), {
  allowedTypes: 'any'
})
const emit = defineEmits<Emits>()

const storageStore = useStorageStore()

// Row selection for left and right panes
const leftPaneSelection = ref<Record<string, boolean>>({})
const rightPaneSelection = ref<Record<string, boolean>>({})

// Fetch all assets
const { data: assetsData } = useQuery({
  queryKey: ['assets'],
  queryFn: () => storageStore.getAssets(),
})

// Transform assets to the record format
const transformedAssets = computed<AssetRecord[]>(() => {
  if (!assetsData.value) return []

  let assets = assetsData.value as Asset[]

  // Filter by allowed types if not 'any'
  if (props.allowedTypes !== 'any') {
    if (props.allowedTypes === 'images') {
      assets = assets.filter(a => a.type.startsWith('image/'))
    } else if (props.allowedTypes === 'videos') {
      assets = assets.filter(a => a.type === 'video')
    } else if (props.allowedTypes === 'pdf') {
      assets = assets.filter(a => a.type === 'application/pdf' || a.type === 'pdf')
    }
  }

  return assets.map(a => ({
    id: a.id,
    filename: a.filename,
    type: a.type,
    size: a.size,
    path: a.path,
    createdAt: a.createdAt,
  }))
})

// Available assets (left pane) - exclude already selected assets
const availableAssets = computed(() => {
  return transformedAssets.value.filter(a =>
    !props.modelValue.some(m => m.id === a.id)
  )
})

// Column definitions for asset tables
const createAssetColumns = () => {
  const sampleData: AssetRecord = {
    id: 0,
    filename: '',
    type: '',
    size: 0,
    path: '',
    createdAt: new Date()
  }

  return createColumns<AssetRecord>(
    sampleData,
    {
      excludeFields: ['id'],
      includeActions: false,
      fieldOptions: {
        filename: {
          header: 'Name',
          enableSorting: true,
          cell: ({ row }) => removeFileExtension(row.getValue('filename') as string)
        },
        type: {
          header: 'Type',
          enableSorting: true,
          cell: ({ row }) => {
            const type = row.getValue('type') as string
            const variant = getTypeBadgeVariant(type)
            return h(Badge, { variant }, () => variant.toUpperCase())
          }
        },
        size: {
          header: 'Size',
          enableSorting: true,
          cell: ({ row }) => formatBytes(row.getValue('size') as number)
        },
        path: {
          header: 'Folder',
          enableSorting: true,
          cell: ({ row }) => getFolderFromPath(row.getValue('path') as string)
        },
        createdAt: {
          header: 'Created',
          enableSorting: true,
          cell: ({ row }) => format(new Date(row.getValue('createdAt')), 'MMM dd, yyyy')
        },
      },
    }
  )
}

// Create columns once and reuse
const assetColumns = createAssetColumns()

// Get selected records from left pane
const getSelectedLeftPaneRecords = () => {
  const selectedIndices = Object.keys(leftPaneSelection.value)
    .filter(key => leftPaneSelection.value[key])
    .map(key => parseInt(key))

  return availableAssets.value.filter((_, index) =>
    selectedIndices.includes(index)
  )
}

// Get selected records from right pane
const getSelectedRightPaneRecords = () => {
  const selectedIndices = Object.keys(rightPaneSelection.value)
    .filter(key => rightPaneSelection.value[key])
    .map(key => parseInt(key))

  return props.modelValue.filter((_, index) =>
    selectedIndices.includes(index)
  )
}

// Add button handler
const handleAdd = () => {
  const recordsToAdd = getSelectedLeftPaneRecords()
  emit('update:modelValue', [...props.modelValue, ...recordsToAdd])
  leftPaneSelection.value = {} // Clear selection
}

// Remove button handler
const handleRemove = () => {
  const recordsToRemove = getSelectedRightPaneRecords()
  const removeSet = new Set(recordsToRemove.map(r => r.id))
  emit('update:modelValue', props.modelValue.filter(m => !removeSet.has(m.id)))
  rightPaneSelection.value = {} // Clear selection
}

// Reset button handler
const handleReset = () => {
  emit('update:modelValue', [])
  leftPaneSelection.value = {}
  rightPaneSelection.value = {}
}

// Check if buttons should be enabled
const isAddButtonEnabled = computed(() => {
  return Object.values(leftPaneSelection.value).some(v => v)
})

const isRemoveButtonEnabled = computed(() => {
  return Object.values(rightPaneSelection.value).some(v => v)
})

// Update left pane selection
const handleLeftPaneUpdate = (selection: Record<string, boolean>) => {
  leftPaneSelection.value = selection
}

// Update right pane selection
const handleRightPaneUpdate = (selection: Record<string, boolean>) => {
  rightPaneSelection.value = selection
}

// Get unique types and folders for filters
const typeFilterOptions = computed(() => {
  const types = Array.from(new Set(transformedAssets.value.map(a => {
    const variant = getTypeBadgeVariant(a.type)
    return variant.toUpperCase()
  })))

  return types.map(type => ({
    label: type,
    value: type.toLowerCase()
  }))
})

const folderFilterOptions = computed(() => {
  const folders = Array.from(new Set(transformedAssets.value.map(a => getFolderFromPath(a.path))))
    .sort()

  return folders.map(folder => ({
    label: folder,
    value: folder
  }))
})
</script>

<template>
  <div class="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-4 overflow-hidden">
    <!-- Left Pane: Available Assets -->
    <div class="flex flex-col space-y-2 overflow-hidden">
      <h3 class="text-sm font-semibold">Available Assets ({{ availableAssets.length }})</h3>

      <div class="flex-1 overflow-auto">
        <DataTable
          v-if="availableAssets.length > 0"
          :key="`available-${availableAssets.length}`"
          :columns="assetColumns"
          :data="availableAssets"
          search-column="filename"
          :search-columns="['filename']"
          search-placeholder="Search assets..."
          :faceted-filter-columns="['type', 'path']"
          :filter-options="{
            type: typeFilterOptions,
            path: folderFilterOptions
          }"
          @update:row-selection="handleLeftPaneUpdate"
        />
        <div v-else class="flex items-center justify-center h-40 border-2 border-dashed rounded-md">
          <span class="text-sm text-muted-foreground">No assets available</span>
        </div>
      </div>
    </div>

    <!-- Middle: Action Buttons -->
    <div class="hidden lg:flex flex-col items-center justify-center space-y-2">
      <Button
        variant="outline"
        size="icon"
        :disabled="!isAddButtonEnabled"
        @click="handleAdd"
        title="Add selected assets"
      >
        <ArrowRight class="h-4 w-4" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        :disabled="!isRemoveButtonEnabled"
        @click="handleRemove"
        title="Remove selected assets"
      >
        <ArrowLeft class="h-4 w-4" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        @click="handleReset"
        title="Reset selection"
      >
        <RotateCcw class="h-4 w-4" />
      </Button>
    </div>

    <!-- Mobile: Action Buttons -->
    <div class="lg:hidden flex items-center justify-center space-x-2 py-2">
      <Button
        variant="outline"
        :disabled="!isAddButtonEnabled"
        @click="handleAdd"
      >
        <ArrowRight class="h-4 w-4 mr-2" />
        Add Selected
      </Button>
      <Button
        variant="outline"
        :disabled="!isRemoveButtonEnabled"
        @click="handleRemove"
      >
        <ArrowLeft class="h-4 w-4 mr-2" />
        Remove Selected
      </Button>
      <Button
        variant="outline"
        @click="handleReset"
      >
        <RotateCcw class="h-4 w-4" />
      </Button>
    </div>

    <!-- Right Pane: Selected Assets for Collection -->
    <div class="flex flex-col space-y-2 overflow-hidden">
      <h3 class="text-sm font-semibold">Selected Assets ({{ modelValue.length }})</h3>

      <div class="flex-1 overflow-auto">
        <DataTable
          v-if="modelValue.length > 0"
          :key="`selected-${modelValue.length}`"
          :columns="assetColumns"
          :data="modelValue"
          search-column="filename"
          :search-columns="['filename']"
          search-placeholder="Search selected assets..."
          :faceted-filter-columns="['type', 'path']"
          :filter-options="{
            type: typeFilterOptions,
            path: folderFilterOptions
          }"
          @update:row-selection="handleRightPaneUpdate"
        />
        <div v-else class="flex flex-col items-center justify-center h-40 border-2 border-dashed rounded-md">
          <span class="text-sm text-muted-foreground">No assets selected for collection</span>
          <span class="text-xs text-muted-foreground mt-1">Select assets from the left and click Add</span>
        </div>
      </div>
    </div>
  </div>
</template>
