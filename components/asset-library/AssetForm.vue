<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'
import { Upload, X, Play, Loader2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { useToast } from '@/components/ui/toast/use-toast'
import { useStorageStore } from '@/stores/storage'
import { useCollectionStore } from '@/stores/collection'

interface Props {
  open: boolean
  mode?: 'create' | 'edit'
  assetId?: number
}

interface Emits {
  (e: 'update:open', value: boolean): void
  (e: 'success'): void
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'create',
})
const emit = defineEmits<Emits>()

const { toast } = useToast()
const storageStore = useStorageStore()
const collectionStore = useCollectionStore()

// Form state
const activeTab = ref('upload')
const selectedFile = ref<File | null>(null)
const imagePreview = ref<string | null>(null)
const videoPreview = ref<string | null>(null)
const videoPreviewLoading = ref(false)
const isSubmitting = ref(false)
const currentAsset = ref<any | null>(null)

// Load collections
const collections = ref<any[]>([])
const loadCollections = async () => {
  collections.value = await collectionStore.getCollections()
}
loadCollections()

// Load existing folders from assets
const existingFolders = ref<string[]>(['public', 'images', 'pdfs', 'videos'])

// Form schema
const formSchema = toTypedSchema(
  z.object({
    filename: z.string().min(1, 'Filename is required'),
    description: z.string().optional(),
    folder: z.string().min(1, 'Folder is required'),
    collectionIds: z.array(z.number()).optional(),
    videoUrl: z.string().optional(),
  })
)

const { handleSubmit, setFieldValue, values } = useForm({
  validationSchema: formSchema,
  initialValues: {
    filename: '',
    description: '',
    folder: 'public',
    collectionIds: [],
    videoUrl: '',
  },
})

// File handling
const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (!file) return

  // Validate file type
  const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/gif', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    toast({
      title: 'Invalid file type',
      description: 'Only PDF and image files are allowed',
      variant: 'destructive',
    })
    return
  }

  // Validate file size (5MB)
  const maxSize = 5 * 1024 * 1024
  if (file.size > maxSize) {
    toast({
      title: 'File too large',
      description: 'File size must not exceed 5MB',
      variant: 'destructive',
    })
    return
  }

  selectedFile.value = file
  setFieldValue('filename', file.name)

  // Generate preview for images
  if (file.type.startsWith('image/')) {
    const reader = new FileReader()
    reader.onload = (e) => {
      imagePreview.value = e.target?.result as string
    }
    reader.readAsDataURL(file)

    // Auto-select Images collection
    const imagesCollection = collections.value.find(c => c.title === 'Images')
    if (imagesCollection) {
      setFieldValue('collectionIds', [imagesCollection.id])
    }
  } else if (file.type === 'application/pdf') {
    imagePreview.value = null

    // Auto-select PDFs collection
    const pdfsCollection = collections.value.find(c => c.title === 'PDFs')
    if (pdfsCollection) {
      setFieldValue('collectionIds', [pdfsCollection.id])
    }
  }
}

const removeFile = () => {
  selectedFile.value = null
  imagePreview.value = null
  setFieldValue('filename', '')
}

// Video URL handling
const isYouTubeUrl = (url: string): boolean => {
  return /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)/.test(url)
}

const getYouTubeVideoId = (url: string): string | null => {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)
  return match ? match[1] : null
}

watch(() => values.videoUrl, (newUrl) => {
  if (newUrl && isYouTubeUrl(newUrl)) {
    const videoId = getYouTubeVideoId(newUrl)
    if (videoId) {
      videoPreviewLoading.value = true
      videoPreview.value = `https://www.youtube.com/embed/${videoId}`

      // Auto-select Videos collection
      const videosCollection = collections.value.find(c => c.title === 'Videos')
      if (videosCollection) {
        setFieldValue('collectionIds', [videosCollection.id])
      }
    }
  } else if (newUrl) {
    videoPreviewLoading.value = true
    videoPreview.value = newUrl
  } else {
    videoPreview.value = null
    videoPreviewLoading.value = false
  }
})

// Form submission
const onSubmit = handleSubmit(async (values) => {
  // Manual validation for create mode
  if (props.mode === 'create') {
    if (activeTab.value === 'upload' && !selectedFile.value) {
      toast({
        title: 'Validation Error',
        description: 'Please select a file to upload',
        variant: 'destructive',
      })
      return
    }
    if (activeTab.value === 'video' && (!values.videoUrl || values.videoUrl.length === 0)) {
      toast({
        title: 'Validation Error',
        description: 'Please enter a video URL',
        variant: 'destructive',
      })
      return
    }
    if (activeTab.value === 'video' && values.videoUrl) {
      // Validate URL format
      try {
        new URL(values.videoUrl)
      } catch {
        toast({
          title: 'Validation Error',
          description: 'Please enter a valid URL',
          variant: 'destructive',
        })
        return
      }
    }
  }

  isSubmitting.value = true

  try {
    if (props.mode === 'edit' && currentAsset.value) {
      // Edit mode - only update description and collections
      await storageStore.updateAsset(currentAsset.value.id, {
        description: values.description || '',
        collectionIds: values.collectionIds,
      })

      toast({
        title: 'Success',
        description: 'Asset updated successfully',
      })
    } else if (activeTab.value === 'upload' && selectedFile.value) {
      // Upload file
      const uploadResult = await storageStore.uploadFile(selectedFile.value, values.folder)

      if (!uploadResult) {
        isSubmitting.value = false
        return
      }

      const publicUrl = await storageStore.getPublicUrl(uploadResult.path)

      // Add asset to database
      await storageStore.addAsset({
        filename: values.filename,
        description: values.description || '',
        fullPath: uploadResult.path,
        path: uploadResult.path,
        type: selectedFile.value.type,
        size: uploadResult.size,
        url: publicUrl,
        //@ts-expect-error
        collectionIds: values.collectionIds,
      })

      toast({
        title: 'Success',
        description: 'Asset uploaded successfully',
      })
    } else if (activeTab.value === 'video' && values.videoUrl) {
      // Add video embed as asset
      await storageStore.addAsset({
        filename: values.filename,
        description: values.description || '',
        fullPath: 'videos/embed',
        path: 'videos/embed',
        type: 'video',
        size: 0,
        url: values.videoUrl,
        //@ts-expect-error
        collectionIds: values.collectionIds,
      })

      toast({
        title: 'Success',
        description: 'Video embed added successfully',
      })
    }

    emit('success')
    emit('update:open', false)
    resetForm()
  } catch (error) {
    console.error('Submit error:', error)
    toast({
      title: 'Error',
      description: 'Failed to save asset',
      variant: 'destructive',
    })
  } finally {
    isSubmitting.value = false
  }
})

const resetForm = () => {
  selectedFile.value = null
  imagePreview.value = null
  videoPreview.value = null
  videoPreviewLoading.value = false
  activeTab.value = 'upload'
}

watch(() => props.open, (newVal) => {
  if (!newVal) {
    resetForm()
  }
})

// Load asset data in edit mode
watch(() => props.assetId, async (newAssetId) => {
  if (newAssetId && props.mode === 'edit') {
    try {
      const assets = await storageStore.getAssets()
      const asset = assets?.find((a: any) => a.id === newAssetId)

      if (asset) {
        currentAsset.value = asset

        // Populate form fields
        setFieldValue('filename', asset.filename)
        setFieldValue('description', asset.description || '')
        setFieldValue('folder', asset.path.split('/')[0] || 'public')

        // Load collection IDs
        const collectionIds = asset.collections?.map((c: any) => c.collectionId) || []
        setFieldValue('collectionIds', collectionIds)

        // Set active tab based on asset type
        if (asset.size === 0 && asset.type === 'video') {
          activeTab.value = 'video'
          setFieldValue('videoUrl', asset.url)
        }
      }
    } catch (error) {
      console.error('Failed to load asset:', error)
      toast({
        title: 'Error',
        description: 'Failed to load asset data',
        variant: 'destructive',
      })
    }
  }
}, { immediate: true })
</script>

<template>
  <Dialog :open="open" @update:open="(val) => emit('update:open', val)">
    <DialogContent class="max-w-2xl">
      <DialogHeader>
        <DialogTitle>{{ mode === 'create' ? 'New Asset' : 'Edit Asset' }}</DialogTitle>
        <DialogDescription>
          Upload files or embed videos from external sources
        </DialogDescription>
      </DialogHeader>

      <form @submit="onSubmit">
        <!-- Only show tabs in create mode -->
        <Tabs v-if="mode === 'create'" v-model="activeTab" class="w-full">
          <TabsList class="grid w-full grid-cols-2">
            <TabsTrigger value="upload">
              File Upload
            </TabsTrigger>
            <TabsTrigger value="video">
              Video Embed
            </TabsTrigger>
          </TabsList>

          <!-- File Upload Tab -->
          <TabsContent value="upload" class="space-y-4">
            <div class="space-y-2">
              <Label>File</Label>
              <!-- @vue-expect-error -->
              <div
                v-if="!selectedFile"
                class="flex h-32 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed transition-colors hover:border-primary hover:bg-accent"
                @click="() => $refs.fileInput?.click()"
              >
                <div class="flex flex-col items-center gap-2 text-muted-foreground">
                  <Upload class="h-8 w-8" />
                  <span class="text-sm">Click to upload or drag and drop</span>
                  <span class="text-xs">PDF, PNG, JPG, GIF, WEBP (max 5MB)</span>
                </div>
              </div>

              <!-- File Preview -->
              <div v-else class="space-y-2">
                <div v-if="imagePreview" class="relative">
                  <img :src="imagePreview" alt="Preview" class="h-48 w-full rounded-lg object-contain" />
                  <Button
                    variant="destructive"
                    size="icon"
                    class="absolute right-2 top-2"
                    @click="removeFile"
                  >
                    <X class="h-4 w-4" />
                  </Button>
                </div>
                <div v-else class="flex items-center justify-between rounded-lg border p-3">
                  <span class="text-sm">{{ selectedFile.name }}</span>
                  <Button variant="ghost" size="icon" @click="removeFile">
                    <X class="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <input
                ref="fileInput"
                type="file"
                accept="application/pdf,image/*"
                class="hidden"
                @change="handleFileChange"
              />
            </div>

            <FormField v-slot="{ componentField }" name="filename">
              <FormItem>
                <FormLabel>Filename</FormLabel>
                <FormControl>
                  <Input v-bind="componentField" />
                </FormControl>
                <FormMessage />
              </FormItem>
            </FormField>
          </TabsContent>

          <!-- Video Embed Tab -->
          <TabsContent value="video" class="space-y-4">
            <FormField v-slot="{ componentField }" name="videoUrl">
              <FormItem>
                <FormLabel>Video URL</FormLabel>
                <FormControl>
                  <Input v-bind="componentField" placeholder="https://youtube.com/watch?v=..." />
                </FormControl>
                <FormMessage />
              </FormItem>
            </FormField>

            <!-- Video Preview -->
            <div v-if="videoPreview" class="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
              <Skeleton v-if="videoPreviewLoading" class="absolute inset-0 rounded-lg" />
              <iframe
                v-if="isYouTubeUrl(values.videoUrl || '')"
                :src="videoPreview"
                class="h-full w-full"
                :class="{ 'opacity-0': videoPreviewLoading }"
                frameborder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen
                @load="videoPreviewLoading = false"
              />
              <video
                v-else
                :src="videoPreview"
                controls
                class="h-full w-full"
                :class="{ 'opacity-0': videoPreviewLoading }"
                @loadeddata="videoPreviewLoading = false"
              />
            </div>

            <FormField v-slot="{ componentField }" name="filename">
              <FormItem>
                <FormLabel>Filename</FormLabel>
                <FormControl>
                  <Input v-bind="componentField" placeholder="Enter a descriptive filename" />
                </FormControl>
                <FormMessage />
              </FormItem>
            </FormField>
          </TabsContent>
        </Tabs>

        <!-- Common Fields -->
        <div class="mt-4 space-y-4">
          <!-- Filename (in edit mode, shown as disabled) -->
          <FormField v-if="mode === 'edit'" v-slot="{ componentField }" name="filename">
            <FormItem>
              <FormLabel>Filename</FormLabel>
              <FormControl>
                <Input v-bind="componentField" disabled />
              </FormControl>
              <FormMessage />
            </FormItem>
          </FormField>

          <!-- Folder (in edit mode, shown as disabled) -->
          <FormField v-if="mode === 'edit'" v-slot="{ componentField }" name="folder">
            <FormItem>
              <FormLabel>Folder</FormLabel>
              <FormControl>
                <Input v-bind="componentField" disabled />
              </FormControl>
              <FormMessage />
            </FormItem>
          </FormField>

          <FormField v-slot="{ componentField }" name="description">
            <FormItem>
              <FormLabel>Description (Optional)</FormLabel>
              <FormControl>
                <Textarea v-bind="componentField" rows="3" />
              </FormControl>
              <FormMessage />
            </FormItem>
          </FormField>

          <FormField v-slot="{ componentField }" name="collectionIds">
            <FormItem>
              <FormLabel>Add to Collection (Optional)</FormLabel>
              <FormControl>
                <Select v-bind="componentField" multiple>
                  <SelectTrigger>
                    <SelectValue placeholder="Select collections" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="collection in collections" :key="collection.id" :value="collection.id">
                      {{ collection.title }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          </FormField>
        </div>

        <DialogFooter class="mt-6">
          <Button
            type="button"
            variant="outline"
            @click="emit('update:open', false)"
          >
            Cancel
          </Button>
          <Button type="submit" :disabled="isSubmitting">
            <Loader2 v-if="isSubmitting" class="w-4 h-4 mr-2 animate-spin"/>
            {{ isSubmitting ? 'Saving...' : mode === 'create' ? 'Create' : 'Update' }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
