<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'
import {
  FileText,
  Image as ImageIcon,
  Clapperboard,
  Folder,
  FolderOpen,
  Files,
  FileImage,
  FileVideo,
  Book,
  Bookmark,
  Upload,
  X,
} from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
  FormDescription,
} from '@/components/ui/form'
import AssetSelectionPane from './AssetSelectionPane.vue'
import { useToast } from '@/components/ui/toast/use-toast'
import { useCollectionStore } from '@/stores/collection'
import { useStorageStore } from '@/stores/storage'
import { COLLECTION_COLORS, COLLECTION_ICONS } from '@/stores/types'

interface Props {
  open: boolean
  mode?: 'create' | 'edit'
  collectionId?: number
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
const collectionStore = useCollectionStore()
const storageStore = useStorageStore()

// Icon components mapping
const iconComponents = {
  FileText,
  Image: ImageIcon,
  Clapperboard,
  Folder,
  FolderOpen,
  Files,
  FileImage,
  FileVideo,
  Book,
  Bookmark,
}

// Form state
const isSubmitting = ref(false)
const thumbnailFile = ref<File | null>(null)
const thumbnailPreview = ref<string | null>(null)
const selectedAssets = ref<any[]>([])

// Form schema
const formSchema = toTypedSchema(
  z.object({
    title: z.string().min(2, 'Title must be at least 2 characters'),
    description: z.string().optional(),
    type: z.enum(['any', 'images', 'videos', 'pdf']).default('any'),
    color: z.string().optional(),
    icon: z.string().optional(),
    pinned: z.boolean().default(false),
  })
)

const { handleSubmit, setFieldValue, values, resetForm } = useForm({
  validationSchema: formSchema,
  initialValues: {
    title: '',
    description: '',
    type: 'any' as 'any' | 'images' | 'videos' | 'pdf',
    color: COLLECTION_COLORS[0].value,
    icon: COLLECTION_ICONS[0],
    pinned: false,
  },
})

// Load existing collection data when editing
watch(() => props.open, async (newVal) => {
  if (newVal && props.mode === 'edit' && props.collectionId) {
    const collection = await collectionStore.getCollectionById(props.collectionId)
    if (collection) {
      setFieldValue('title', collection.title)
      setFieldValue('description', collection.description || '')
      setFieldValue('type', collection.type as any || 'any')
      setFieldValue('color', collection.color || COLLECTION_COLORS[0].value)
      setFieldValue('icon', collection.icon || COLLECTION_ICONS[0])
      setFieldValue('pinned', collection.pinned)

      // Load associated assets
      if (collection.assets) {
        selectedAssets.value = collection.assets.map((ac: any) => ac.asset)
      }

      if (collection.thumbnail) {
        thumbnailPreview.value = collection.thumbnail
      }
    }
  } else if (!newVal) {
    resetFormState()
  }
})

// Handle thumbnail upload
const handleThumbnailChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (!file) return

  // Validate file type
  if (!file.type.startsWith('image/')) {
    toast({
      title: 'Invalid file type',
      description: 'Only image files are allowed for thumbnails',
      variant: 'destructive',
    })
    return
  }

  // Validate file size (5MB)
  const maxSize = 5 * 1024 * 1024
  if (file.size > maxSize) {
    toast({
      title: 'File too large',
      description: 'Thumbnail size must not exceed 5MB',
      variant: 'destructive',
    })
    return
  }

  thumbnailFile.value = file

  // Generate preview
  const reader = new FileReader()
  reader.onload = (e) => {
    thumbnailPreview.value = e.target?.result as string
  }
  reader.readAsDataURL(file)
}

const removeThumbnail = () => {
  thumbnailFile.value = null
  thumbnailPreview.value = null
}

// Form submission
const onSubmit = handleSubmit(async (formValues) => {
  isSubmitting.value = true

  try {
    let thumbnailUrl = thumbnailPreview.value

    // Upload thumbnail if new file selected
    if (thumbnailFile.value) {
      const uploadResult = await storageStore.uploadFile(thumbnailFile.value, 'thumbnails')
      if (uploadResult) {
        thumbnailUrl = await storageStore.getPublicUrl(uploadResult.fullPath)
      }
    }

    const payload = {
      title: formValues.title,
      description: formValues.description,
      type: formValues.type,
      color: formValues.color,
      icon: formValues.icon,
      pinned: formValues.pinned,
      thumbnail: thumbnailUrl || undefined,
      assetIds: selectedAssets.value.map(a => a.id),
    }

    if (props.mode === 'create') {
      await collectionStore.addCollection(payload)
    } else if (props.collectionId) {
      await collectionStore.updateCollection(props.collectionId, payload)
    }

    emit('success')
    emit('update:open', false)
    resetFormState()
  } catch (error) {
    console.error('Submit error:', error)
    toast({
      title: 'Error',
      description: 'Failed to save collection',
      variant: 'destructive',
    })
  } finally {
    isSubmitting.value = false
  }
})

const resetFormState = () => {
  resetForm()
  selectedAssets.value = []
  thumbnailFile.value = null
  thumbnailPreview.value = null
}

// Compute allowed asset types based on collection type
const allowedAssetTypes = computed(() => {
  return values.type as 'any' | 'images' | 'videos' | 'pdf'
})
</script>

<template>
  <Dialog :open="open" @update:open="(val) => emit('update:open', val)">
    <DialogContent class="max-w-6xl max-h-[95vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>{{ mode === 'create' ? 'New Collection' : 'Edit Collection' }}</DialogTitle>
        <DialogDescription>
          Organize your assets into custom collections
        </DialogDescription>
      </DialogHeader>

      <form @submit="onSubmit" class="space-y-6">
        <!-- Basic Information -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField v-slot="{ componentField }" name="title">
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input v-bind="componentField" placeholder="e.g., Marketing Materials" />
              </FormControl>
              <FormMessage />
            </FormItem>
          </FormField>

          <FormField v-slot="{ componentField }" name="type">
            <FormItem>
              <FormLabel>Type</FormLabel>
              <FormControl>
                <Select v-bind="componentField">
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any</SelectItem>
                    <SelectItem value="images">Images Only</SelectItem>
                    <SelectItem value="videos">Videos Only</SelectItem>
                    <SelectItem value="pdf">PDFs Only</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormDescription>
                Restrict assets to specific types or allow any
              </FormDescription>
              <FormMessage />
            </FormItem>
          </FormField>
        </div>

        <FormField v-slot="{ componentField }" name="description">
          <FormItem>
            <FormLabel>Description (Optional)</FormLabel>
            <FormControl>
              <Textarea v-bind="componentField" rows="3" placeholder="Describe this collection..." />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>

        <!-- Visual Customization -->
        <div class="space-y-4">
          <h3 class="text-sm font-medium">Appearance</h3>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <!-- Color Picker -->
            <FormField v-slot="{ componentField }" name="color">
              <FormItem>
                <FormLabel>Color</FormLabel>
                <div class="grid grid-cols-5 gap-1.5">
                  <button
                    v-for="color in COLLECTION_COLORS"
                    :key="color.value"
                    type="button"
                    class="h-8 w-8 rounded-md border-2 transition-all"
                    :class="{
                      'ring-2 ring-offset-2 ring-primary': componentField.modelValue === color.value,
                      'border-muted': componentField.modelValue !== color.value
                    }"
                    :style="{ backgroundColor: color.value }"
                    :title="color.name"
                    @click="setFieldValue('color', color.value)"
                  />
                </div>
                <FormMessage />
              </FormItem>
            </FormField>

            <!-- Icon Picker -->
            <FormField v-slot="{ componentField }" name="icon">
              <FormItem>
                <FormLabel>Icon</FormLabel>
                <div class="grid grid-cols-5 gap-1.5">
                  <button
                    v-for="iconName in COLLECTION_ICONS"
                    :key="iconName"
                    type="button"
                    class="h-8 w-8 rounded-md border-2 flex items-center justify-center transition-all"
                    :class="{
                      'ring-2 ring-offset-2 ring-primary border-primary': componentField.modelValue === iconName,
                      'border-muted hover:border-primary/50': componentField.modelValue !== iconName
                    }"
                    :title="iconName"
                    @click="setFieldValue('icon', iconName)"
                  >
                    <component :is="iconComponents[iconName]" class="h-4 w-4" />
                  </button>
                </div>
                <FormMessage />
              </FormItem>
            </FormField>

            <!-- Thumbnail Upload -->
            <div class="space-y-2">
              <Label>Thumbnail</Label>
              <div v-if="!thumbnailPreview" class="flex flex-col gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  class="w-full"
                  @click="() => $refs.thumbnailInput?.click()"
                >
                  <Upload class="h-3 w-3 mr-2" />
                  Upload
                </Button>
                <p class="text-xs text-muted-foreground">Optional</p>
              </div>

              <div v-else class="relative inline-block">
                <img :src="thumbnailPreview" alt="Thumbnail preview" class="h-24 rounded-lg" />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  class="absolute -right-1 -top-1 h-6 w-6"
                  @click="removeThumbnail"
                >
                  <X class="h-3 w-3" />
                </Button>
              </div>

              <input
                ref="thumbnailInput"
                type="file"
                accept="image/*"
                class="hidden"
                @change="handleThumbnailChange"
              />
            </div>
          </div>

          <!-- Pinned Checkbox -->
          <FormField v-slot="{ componentField }" name="pinned">
            <FormItem class="flex flex-row items-start space-x-3 space-y-0">
              <FormControl>
                <Checkbox v-bind="componentField" />
              </FormControl>
              <div class="space-y-1 leading-none">
                <FormLabel>Pin this collection</FormLabel>
                <FormDescription>
                  Pinned collections appear at the top of the Asset Library
                </FormDescription>
              </div>
            </FormItem>
          </FormField>
        </div>

        <!-- Asset Selection -->
        <div class="space-y-2">
          <h3 class="text-sm font-medium">Assets</h3>
          <AssetSelectionPane
            v-model="selectedAssets"
            :allowed-types="allowedAssetTypes"
          />
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            @click="emit('update:open', false)"
          >
            Cancel
          </Button>
          <Button type="submit" :disabled="isSubmitting">
            <Loader2 v-if="isSubmitting" class="w-4 h-4 mr-2 animate-spin"/>
            {{ isSubmitting ? 'Saving...' : mode === 'create' ? 'Create Collection' : 'Update Collection' }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
