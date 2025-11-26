<script setup lang="ts">
import { ref, computed, h } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { Plus, MoreVertical, Eye, Edit2, Trash2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import DataTable from '~/components/datatable/DataTable.vue'
import { createColumns } from '~/components/datatable/utils'
import CollectionCard from '@/components/asset-library/CollectionCard.vue'
import AssetForm from '@/components/asset-library/AssetForm.vue'
import AssetGalleryDialog from '@/components/asset-library/AssetGalleryDialog.vue'
import FileViewerDialog from '@/components/asset-library/FileViewerDialog.vue'
import { useStorageStore } from '@/stores/storage'
import { useCollectionStore } from '@/stores/collection'
import { usePermissions } from '@/composables/usePermissions'
import { formatBytes, getTypeBadgeVariant, removeFileExtension, getFolderFromPath, getUniqueFolders } from '@/utils/asset-library'
import { format } from 'date-fns'
import type { Asset } from '@prisma/client'

const storageStore = useStorageStore()
const collectionStore = useCollectionStore()
const { canCreate, canEdit, canDelete } = usePermissions()

// Dialogs state
const showAssetForm = ref(false)
const showGalleryDialog = ref(false)
const showDeleteDialog = ref(false)
const showFileViewer = ref(false)
const selectedAsset = ref<Asset | null>(null)
const selectedCollection = ref<any | null>(null)
const assetFormMode = ref<'create' | 'edit'>('create')

// Fetch assets
const { data: assets, refetch: refetchAssets } = useQuery({
  queryKey: ['assets'],
  queryFn: () => storageStore.getAssets(),
})

// Fetch pinned collections
const { data: pinnedCollections, refetch: refetchCollections } = useQuery({
  queryKey: ['collections', 'pinned'],
  queryFn: () => collectionStore.getCollections({ pinned: true }),
})

// DataTable configuration
interface AssetRow {
  id: number
  filename: string
  size: number
  type: string
  path: string
  createdAt: Date
}

const transformedAssets = computed<AssetRow[]>(() => {
  if (!assets.value) return []
  return assets.value.map((asset: Asset) => ({
    id: asset.id,
    filename: asset.filename,
    size: asset.size,
    type: asset.type,
    path: asset.path,
    createdAt: asset.createdAt,
  }))
})

const assetColumns = createColumns<AssetRow>(
  {
    id: 0,
    filename: '',
    size: 0,
    type: '',
    path: '',
    createdAt: new Date(),
  },
  {
    excludeFields: ['id'],
    includeActions: true,
    fieldOptions: {
      filename: {
        header: 'Name',
        enableSorting: true,
        cell: ({ row }) => removeFileExtension(row.getValue('filename') as string),
      },
      size: {
        header: 'Size',
        enableSorting: true,
        cell: ({ row }) => formatBytes(row.getValue('size') as number),
      },
      type: {
        header: 'Type',
        enableSorting: true,
        cell: ({ row }) => {
          const type = row.getValue('type') as string
          const variant = getTypeBadgeVariant(type)
          return h(Badge, { variant }, () => variant.toUpperCase())
        },
      },
      path: {
        header: 'Folder',
        enableSorting: true,
        cell: ({ row }) => getFolderFromPath(row.getValue('path') as string),
      },
      createdAt: {
        header: 'Uploaded on',
        enableSorting: true,
        cell: ({ row }) => format(new Date(row.getValue('createdAt')), 'MMM dd, yyyy'),
      },
    },
  }
)

// Menu items based on permissions
const menuItems = computed(() => {
  const items: any[] = [
    { label: 'View', value: 'view' },
  ]

  if (canEdit('asset-library')) {
    items.push({ label: 'Edit', value: 'edit' })
  }

  if (canDelete('asset-library')) {
    items.push({ separator: true })
    items.push({ label: 'Delete', value: 'delete' })
  }

  return items
})

// Filter options
const typeFilterOptions = computed(() => {
  if (!transformedAssets.value) return []

  const types = Array.from(new Set(transformedAssets.value.map(a => {
    const variant = getTypeBadgeVariant(a.type)
    return variant.toUpperCase()
  })))

  return types.map(type => ({
    label: type,
    value: type.toLowerCase(),
  }))
})

const folderFilterOptions = computed(() => {
  if (!assets.value) return []
  const folders = getUniqueFolders(assets.value as Asset[])
  return folders.map(folder => ({
    label: folder,
    value: folder,
  }))
})

// Handlers
const handleNewAsset = () => {
  assetFormMode.value = 'create'
  selectedAsset.value = null
  showAssetForm.value = true
}

const handleViewAsset = (asset: Asset) => {
  selectedAsset.value = asset
  showFileViewer.value = true
}

const handleEditAsset = (asset: Asset) => {
  assetFormMode.value = 'edit'
  selectedAsset.value = asset
  showAssetForm.value = true
}

const handleDeleteAsset = (asset: Asset) => {
  selectedAsset.value = asset
  showDeleteDialog.value = true
}

const confirmDelete = async () => {
  if (!selectedAsset.value) return

  const result = await storageStore.deleteAsset(selectedAsset.value.id)
  if (result === 'success') {
    refetchAssets()
  }

  showDeleteDialog.value = false
  selectedAsset.value = null
}

const handleCollectionClick = (collection: any) => {
  selectedCollection.value = collection
  showGalleryDialog.value = true
}

const handleCollectionEdit = (collection: any) => {
  // Navigate to collection page with edit mode
  navigateTo(`/admin/dashboard/asset-library/collection?edit=${collection.id}`)
}

const handleCollectionDelete = async (collection: any) => {
  const result = await collectionStore.deleteCollection(collection.id)
  if (result === 'success') {
    refetchCollections()
  }
}

const handleCollectionTogglePin = async (collection: any) => {
  await collectionStore.updateCollection(collection.id, {
    pinned: !collection.pinned,
  })
  refetchCollections()
}

const handleAssetFormSuccess = () => {
  refetchAssets()
  refetchCollections()
}

// DataTable action handler
const handleAction = ({ action, row }: { action: string; row: AssetRow }) => {
  const asset = assets.value?.find(a => a.id === row.id)
  if (!asset) return

  switch (action) {
    case 'view':
      handleViewAsset(asset)
      break
    case 'edit':
      handleEditAsset(asset)
      break
    case 'delete':
      handleDeleteAsset(asset)
      break
  }
}

definePageMeta({
  layout: 'dashboard-default'
})
</script>

<template>
  <div class="flex flex-col gap-6 p-6">
    <!-- Header -->
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-3xl font-bold tracking-tight">Asset Library</h1>
        <p class="text-muted-foreground">
          Manage uploaded images, documents, and embedded media
        </p>
      </div>
      <Button
        v-if="canCreate('asset-library')"
        @click="handleNewAsset"
      >
        <Plus class="mr-2 h-4 w-4" />
        New Asset
      </Button>
    </div>

    <!-- Pinned Collections -->
    <div class="space-y-3">
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-semibold">Collections</h2>
        <NuxtLink to="/admin/dashboard/asset-library/collection">
          <Button
            variant="ghost"
          >
            See all collections →
          </Button>
        </NuxtLink>
      </div>

      <div class="relative">
        <ScrollArea class="w-full whitespace-nowrap">
          <div class="flex gap-4 pb-4">
            <div
              v-for="collection in pinnedCollections"
              :key="collection.id"
              class="w-64 shrink-0"
            >
              <CollectionCard
                :collection="collection"
                @click="handleCollectionClick(collection)"
                @edit="handleCollectionEdit(collection)"
                @delete="handleCollectionDelete(collection)"
                @toggle-pin="handleCollectionTogglePin(collection)"
              />
            </div>

            <!-- New Collection Button (Sticky) -->
            <div class="w-64 shrink-0">
              <NuxtLink to="/admin/dashboard/asset-library/collection">
                <CollectionCard
                  is-new-button
                />
              </NuxtLink>
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>

    <!-- Assets DataTable -->
    <div class="space-y-3">
      <h2 class="text-xl font-semibold">Assets</h2>

      <DataTable
        :columns="assetColumns"
        :data="transformedAssets"
        search-column="filename"
        :search-columns="['filename']"
        search-placeholder="Search assets..."
        :faceted-filter-columns="['type', 'path']"
        :filter-options="{
          type: typeFilterOptions,
          path: folderFilterOptions,
        }"
        :menu-items="menuItems"
        @action="handleAction"
      />
    </div>

    <!-- Dialogs -->
    <AssetForm
      v-model:open="showAssetForm"
      :mode="assetFormMode"
      :asset-id="selectedAsset?.id"
      @success="handleAssetFormSuccess"
    />

    <AssetGalleryDialog
      v-if="selectedCollection"
      v-model:open="showGalleryDialog"
      :collection="selectedCollection"
    />

    <FileViewerDialog
      v-model:open="showFileViewer"
      :asset="selectedAsset"
    />

    <AlertDialog v-model:open="showDeleteDialog">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete "{{ selectedAsset?.filename }}" from the asset library and remove it from storage. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction @click="confirmDelete">
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>
