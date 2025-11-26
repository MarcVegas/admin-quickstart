<script setup lang="ts">
import { ref, computed, h, onMounted } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useRoute, useRouter } from 'vue-router'
import { Plus, ArrowLeft, MoreVertical, Eye, Edit2, Trash2 } from 'lucide-vue-next'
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
import CollectionForm from '@/components/asset-library/CollectionForm.vue'
import AssetGalleryDialog from '@/components/asset-library/AssetGalleryDialog.vue'
import { useCollectionStore } from '@/stores/collection'
import { usePermissions } from '@/composables/usePermissions'
import { useToast } from '@/components/ui/toast/use-toast'
import { formatBytes } from '@/utils/asset-library'
import { format } from 'date-fns'
import type { CollectionWithStats } from '@/stores/collection'

const route = useRoute()
const router = useRouter()
const collectionStore = useCollectionStore()
const { canCreate, canEdit, canDelete } = usePermissions()
const { toast } = useToast()

// Dialogs state
const showCollectionForm = ref(false)
const showGalleryDialog = ref(false)
const showDeleteDialog = ref(false)
const selectedCollection = ref<CollectionWithStats | null>(null)
const collectionFormMode = ref<'create' | 'edit'>('create')

// Fetch all collections
const { data: allCollections, refetch: refetchCollections } = useQuery({
  queryKey: ['collections', 'all'],
  queryFn: () => collectionStore.getCollections({ forceRefresh: true }),
})

// Fetch pinned collections
const { data: pinnedCollections } = useQuery({
  queryKey: ['collections', 'pinned'],
  queryFn: () => collectionStore.getCollections({ pinned: true }),
})

// Check for edit mode from query params
onMounted(() => {
  if (route.query.edit) {
    const editId = parseInt(route.query.edit as string)
    const collection = allCollections.value?.find(c => c.id === editId)
    if (collection) {
      handleEditCollection(collection)
    }
  }
})

// DataTable configuration
const collectionColumns = createColumns<CollectionWithStats>(
  {
    id: 0,
    title: '',
    description: '',
    type: '',
    color: '',
    icon: '',
    thumbnail: '',
    pinned: false,
    default: false,
    assetCount: 0,
    totalSize: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    excludeFields: ['id', 'color', 'icon', 'thumbnail', 'default'],
    includeActions: true,
    fieldOptions: {
      title: {
        header: 'Name',
        enableSorting: true,
      },
      description: {
        header: 'Description',
        enableSorting: false,
        cell: ({ row }) => {
          const desc = row.getValue('description') as string
          return desc || h('span', { class: 'text-muted-foreground italic' }, 'No description')
        },
      },
      assetCount: {
        header: 'Assets',
        enableSorting: true,
        cell: ({ row }) => {
          const count = row.getValue('assetCount') as number
          const size = row.original.totalSize
          return `${count} file${count !== 1 ? 's' : ''} / ${formatBytes(size)}`
        },
      },
      pinned: {
        header: 'Pinned',
        enableSorting: true,
        cell: ({ row }) => {
          const pinned = row.getValue('pinned') as boolean
          return pinned
            ? h(Badge, { variant: 'secondary' }, () => 'Pinned')
            : h('span', { class: 'text-muted-foreground text-sm' }, '—')
        },
      },
      createdAt: {
        header: 'Created on',
        enableSorting: true,
        cell: ({ row }) => format(new Date(row.getValue('createdAt')), 'MMM dd, yyyy'),
      },
      updatedAt: {
        header: 'Updated on',
        enableSorting: true,
        cell: ({ row }) => format(new Date(row.getValue('updatedAt')), 'MMM dd, yyyy'),
      },
    },
  }
)

// Filter options
const typeFilterOptions = [
  { label: 'Any', value: 'any' },
  { label: 'Images', value: 'images' },
  { label: 'Videos', value: 'videos' },
  { label: 'PDFs', value: 'pdf' },
]

const pinnedFilterOptions = [
  { label: 'Pinned', value: 'true' },
  { label: 'Not Pinned', value: 'false' },
]

// Menu items based on permissions
const collectionMenuItems = computed(() => {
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

// Handlers
const handleNewCollection = () => {
  collectionFormMode.value = 'create'
  selectedCollection.value = null
  showCollectionForm.value = true
}

const handleViewCollection = (collection: CollectionWithStats) => {
  selectedCollection.value = collection
  showGalleryDialog.value = true
}

const handleEditCollection = (collection: CollectionWithStats) => {
  collectionFormMode.value = 'edit'
  selectedCollection.value = collection
  showCollectionForm.value = true
}

const handleDeleteCollection = (collection: CollectionWithStats) => {
  selectedCollection.value = collection
  showDeleteDialog.value = true
}

const confirmDelete = async () => {
  if (!selectedCollection.value) return

  const result = await collectionStore.deleteCollection(selectedCollection.value.id)
  if (result === 'success') {
    refetchCollections()
  }

  showDeleteDialog.value = false
  selectedCollection.value = null
}

const handleCollectionClick = (collection: CollectionWithStats) => {
  selectedCollection.value = collection
  showGalleryDialog.value = true
}

const handleCollectionCardEdit = (collection: CollectionWithStats) => {
  handleEditCollection(collection)
}

const handleCollectionCardDelete = async (collection: CollectionWithStats) => {
  handleDeleteCollection(collection)
}

const handleCollectionTogglePin = async (collection: CollectionWithStats) => {
  await collectionStore.updateCollection(collection.id, {
    pinned: !collection.pinned,
  })
  refetchCollections()
}

const handleCollectionFormSuccess = () => {
  refetchCollections()
  // Clear query params if editing
  if (route.query.edit) {
    router.replace({ query: {} })
  }
}

// DataTable action handler
const handleCollectionAction = ({ action, row }: { action: string; row: CollectionWithStats }) => {
  const collection = allCollections.value?.find(c => c.id === row.id)
  if (!collection) return

  switch (action) {
    case 'view':
      handleViewCollection(collection)
      break
    case 'edit':
      handleEditCollection(collection)
      break
    case 'delete':
      // Prevent deletion of default collections
      if (collection.default) {
        toast({
          title: 'Cannot delete default collection',
          description: 'Default collections (PDFs, Images, Videos) cannot be deleted.',
          variant: 'destructive',
        })
        return
      }
      handleDeleteCollection(collection)
      break
  }
}

const goBack = () => {
  navigateTo('/admin/dashboard/asset-library')
}

definePageMeta({
  layout: 'dashboard-default'
})
</script>

<template>
  <div class="flex flex-col gap-6 p-6">
    <!-- Header -->
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex items-center gap-3">
        <NuxtLink to="/admin/dashboard/asset-library">
          <Button
            variant="ghost"
            size="icon"
          >
            <ArrowLeft class="h-5 w-5" />
          </Button>
        </NuxtLink>
        <div>
          <h1 class="text-3xl font-bold tracking-tight">Collections</h1>
          <p class="text-muted-foreground">
            Group different or similar assets into custom collections
          </p>
        </div>
      </div>
      <Button
        v-if="canCreate('asset-library')"
        @click="handleNewCollection"
      >
        <Plus class="mr-2 h-4 w-4" />
        New Collection
      </Button>
    </div>

    <!-- Pinned Collections -->
    <div class="space-y-3">
      <h2 class="text-xl font-semibold">Pinned Collections</h2>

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
              @edit="handleCollectionCardEdit(collection)"
              @delete="handleCollectionCardDelete(collection)"
              @toggle-pin="handleCollectionTogglePin(collection)"
            />
          </div>

          <div v-if="!pinnedCollections || pinnedCollections.length === 0" class="flex items-center text-sm text-muted-foreground">
            No pinned collections
          </div>
        </div>
      </ScrollArea>
    </div>

    <!-- All Collections DataTable -->
    <div class="space-y-3">
      <h2 class="text-xl font-semibold">All Collections</h2>

      <DataTable
        :columns="collectionColumns"
        :data="allCollections || []"
        search-column="title"
        :search-columns="['title', 'description']"
        search-placeholder="Search collections..."
        :faceted-filter-columns="['type', 'pinned']"
        :filter-options="{
          type: typeFilterOptions,
          pinned: pinnedFilterOptions,
        }"
        :menu-items="collectionMenuItems"
        @action="handleCollectionAction"
      />
    </div>

    <!-- Dialogs -->
    <CollectionForm
      v-model:open="showCollectionForm"
      :mode="collectionFormMode"
      :collection-id="selectedCollection?.id"
      @success="handleCollectionFormSuccess"
    />

    <AssetGalleryDialog
      v-if="selectedCollection"
      v-model:open="showGalleryDialog"
      :collection="selectedCollection"
    />

    <AlertDialog v-model:open="showDeleteDialog">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete the "{{ selectedCollection?.title }}" collection. The assets themselves will not be deleted, only the collection grouping. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction @click="confirmDelete">
            Delete Collection
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>
