<script setup lang="ts">
/**
 * AssetPicker Component - Usage Examples
 *
 * This file demonstrates various ways to use the AssetPicker component
 */

import { ref } from 'vue'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import AssetPicker from './AssetPicker.vue'
import type { AssetPickerConfig } from './AssetPicker.vue'

// Example 1: Default configuration (all features enabled)
const showDefaultPicker = ref(false)
const defaultConfig: AssetPickerConfig = {
  showTabs: true,
  enableVideoEmbed: true,
  allowedTypes: ['image/*', 'application/pdf'],
  maxFileSize: 5 * 1024 * 1024, // 5MB
  defaultTab: 'upload',
}

// Example 2: Images only, no video embed
const showImageOnlyPicker = ref(false)
const imageOnlyConfig: AssetPickerConfig = {
  showTabs: true,
  enableVideoEmbed: false,
  allowedTypes: ['image/*'],
  maxFileSize: 5 * 1024 * 1024,
  defaultTab: 'upload',
}

// Example 3: Library only (no upload tab)
const showLibraryOnlyPicker = ref(false)
const libraryOnlyConfig: AssetPickerConfig = {
  showTabs: false,
  enableVideoEmbed: false,
  defaultTab: 'library',
}

// Example 4: In a Popover
const showPopover = ref(false)

// Example 5: In a Dialog
const showDialog = ref(false)

// Event handlers
const handleFileSelected = (selection: any) => {
  console.log('File selected:', selection)
  // Access: selection.file, selection.filename, selection.size, selection.preview
}

const handleAssetSelected = (selection: any) => {
  console.log('Asset selected:', selection)
  // Access: selection.asset (full Asset record from DB)
}

const handleVideoSelected = (selection: any) => {
  console.log('Video selected:', selection)
  // Access: selection.url, selection.isYouTube, selection.embedUrl
}

const handleConfirm = (selection: any) => {
  console.log('Confirmed selection:', selection)

  // Handle different selection types
  if (selection.type === 'file') {
    // Upload the file
    const formData = new FormData()
    formData.append('file', selection.file)
    // ... perform upload
  } else if (selection.type === 'asset') {
    // Use existing asset
    const assetUrl = selection.asset.url
    // ... use the asset
  } else if (selection.type === 'video') {
    // Use video URL
    const videoUrl = selection.embedUrl || selection.url
    // ... use the video
  }

  // Close dialog/popover
  showDefaultPicker.value = false
  showPopover.value = false
  showDialog.value = false
}
</script>

<template>
  <div class="p-6 space-y-6">
    <h1 class="text-2xl font-bold">AssetPicker Component Examples</h1>

    <!-- Example 1: Default Configuration -->
    <section class="space-y-3">
      <h2 class="text-xl font-semibold">1. Default Configuration (All Features)</h2>
      <p class="text-sm text-muted-foreground">
        Supports file upload, video embeds, and library selection. Both tabs visible.
      </p>
      <Button @click="showDefaultPicker = !showDefaultPicker">
        {{ showDefaultPicker ? 'Hide' : 'Show' }} Default Picker
      </Button>

      <div v-if="showDefaultPicker" class="border rounded-lg p-4">
        <AssetPicker
          :config="defaultConfig"
          @file-selected="handleFileSelected"
          @asset-selected="handleAssetSelected"
          @video-selected="handleVideoSelected"
          @confirm="handleConfirm"
        />
      </div>
    </section>

    <!-- Example 2: Images Only -->
    <section class="space-y-3">
      <h2 class="text-xl font-semibold">2. Images Only (No Video Embed)</h2>
      <p class="text-sm text-muted-foreground">
        Restricted to images only, video embed field hidden.
      </p>
      <Button @click="showImageOnlyPicker = !showImageOnlyPicker">
        {{ showImageOnlyPicker ? 'Hide' : 'Show' }} Image-Only Picker
      </Button>

      <div v-if="showImageOnlyPicker" class="border rounded-lg p-4">
        <AssetPicker
          :config="imageOnlyConfig"
          @confirm="handleConfirm"
        />
      </div>
    </section>

    <!-- Example 3: Library Only -->
    <section class="space-y-3">
      <h2 class="text-xl font-semibold">3. Library Selection Only</h2>
      <p class="text-sm text-muted-foreground">
        Only shows the asset library, no upload capability.
      </p>
      <Button @click="showLibraryOnlyPicker = !showLibraryOnlyPicker">
        {{ showLibraryOnlyPicker ? 'Hide' : 'Show' }} Library-Only Picker
      </Button>

      <div v-if="showLibraryOnlyPicker" class="border rounded-lg p-4">
        <AssetPicker
          :config="libraryOnlyConfig"
          @confirm="handleConfirm"
        />
      </div>
    </section>

    <!-- Example 4: In a Popover -->
    <section class="space-y-3">
      <h2 class="text-xl font-semibold">4. Inside a Popover</h2>
      <p class="text-sm text-muted-foreground">
        AssetPicker embedded in a Popover component.
      </p>

      <Popover v-model:open="showPopover">
        <PopoverTrigger as-child>
          <Button>Open Picker in Popover</Button>
        </PopoverTrigger>
        <PopoverContent class="w-auto p-4">
          <AssetPicker
            @confirm="handleConfirm"
          />
        </PopoverContent>
      </Popover>
    </section>

    <!-- Example 5: In a Dialog -->
    <section class="space-y-3">
      <h2 class="text-xl font-semibold">5. Inside a Dialog</h2>
      <p class="text-sm text-muted-foreground">
        AssetPicker embedded in a Dialog component.
      </p>

      <Dialog v-model:open="showDialog">
        <DialogTrigger as-child>
          <Button>Open Picker in Dialog</Button>
        </DialogTrigger>
        <DialogContent class="max-w-fit">
          <DialogHeader>
            <DialogTitle>Select an Asset</DialogTitle>
          </DialogHeader>
          <AssetPicker
            @confirm="handleConfirm"
          />
        </DialogContent>
      </Dialog>
    </section>

    <!-- Example 6: Form Integration -->
    <section class="space-y-3">
      <h2 class="text-xl font-semibold">6. Form Integration Example</h2>
      <p class="text-sm text-muted-foreground">
        Typical usage in a form where you need to attach a file or select an asset.
      </p>

      <pre class="text-xs bg-muted p-4 rounded-lg overflow-x-auto"><code>&lt;script setup&gt;
const formData = ref({
  title: '',
  description: '',
  attachment: null, // Will be File or Asset
})

const handlePickerConfirm = (selection) => {
  if (selection.type === 'file') {
    formData.value.attachment = selection.file
  } else if (selection.type === 'asset') {
    formData.value.attachment = selection.asset
  }
}

const submitForm = async () => {
  const fd = new FormData()
  fd.append('title', formData.value.title)
  fd.append('description', formData.value.description)

  if (formData.value.attachment instanceof File) {
    fd.append('file', formData.value.attachment)
  } else {
    fd.append('assetId', formData.value.attachment.id)
  }

  // Submit to API...
}
&lt;/script&gt;</code></pre>
    </section>
  </div>
</template>
