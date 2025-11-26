<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from '@/components/ui/toast'
import { profileUpdateSchema, passwordChangeSchema } from '@/lib/validations/user'
import { useAuthStore } from '@/stores/auth'
import { useStorageStore } from '@/stores/storage'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { Loader2, User, Lock, Info, Image as ImageIcon } from 'lucide-vue-next'
import type { z } from 'zod'
import type { Asset } from '@prisma/client'

const authStore = useAuthStore()
const storageStore = useStorageStore()
const queryClient = useQueryClient()

// Fetch current user profile
const { data: profile, isLoading: profileLoading } = useQuery({
  queryKey: ['profile', 'me'],
  queryFn: async () => {
    const response = await authStore.loadUserProfile()
    return response
  }
})

// Profile form data
const profileFormData = ref({
  firstName: '',
  lastName: '',
  avatar: ''
})

// Profile form errors
const profileFormErrors = ref<Record<string, string>>({})

// Password form data
const passwordFormData = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// Password form errors
const passwordFormErrors = ref<Record<string, string>>({})

// Image upload state
const selectedImage = ref<File | null>(null)
const imagePreview = ref<string | null>(null)
const imageError = ref('')

// Watch for profile data and populate form
watch(profile, (newProfile) => {
  if (newProfile) {
    profileFormData.value = {
      firstName: newProfile.firstName || '',
      lastName: newProfile.lastName || '',
      avatar: newProfile.avatar || ''
    }
    // Set image preview to current avatar
    imagePreview.value = newProfile.avatar || null
    selectedImage.value = null
  }
}, { immediate: true })

// Handle image file selection
const handleImageChange = (e: Event) => {
  imageError.value = ''
  const files = (e.target as HTMLInputElement).files
  if (!files || !files[0]) return

  const file = files[0]

  // Validate file type
  if (!file.type.startsWith('image/')) {
    imageError.value = 'Only image files are allowed.'
    return
  }

  // Validate file size (max 1MB)
  if (file.size > 1024 * 1024) {
    imageError.value = 'Image size must be less than 1MB.'
    return
  }

  selectedImage.value = file
  imagePreview.value = URL.createObjectURL(file)
}

// Validate and submit profile
const onProfileSubmit = async () => {
  isUpdatingProfile.value = true
  profileFormErrors.value = {}
  imageError.value = ''

  try {
    // Handle image upload if a new image was selected
    if (selectedImage.value) {
      const uploadRes = await storageStore.uploadFile(selectedImage.value, 'public')
      if (!uploadRes) {
        imageError.value = 'Failed to upload image.'
        isUpdatingProfile.value = false
        return
      }

      // Get public URL
      const url = await storageStore.getPublicUrl(uploadRes.path)

      // Save asset info
      const newAsset = {
        filename: selectedImage.value.name,
        fullPath: uploadRes.fullPath,
        path: uploadRes.path,
        type: selectedImage.value.type,
        url,
        size: uploadRes.size,
        description: `Avatar of ${profileFormData.value.firstName} ${profileFormData.value.lastName}`
      } as Asset


      const asset = await storageStore.addAsset(newAsset)
      if (asset && asset.url) {
        profileFormData.value.avatar = asset.url
      }
    }

    // Validate form data
    const validated = profileUpdateSchema.parse(profileFormData.value)
    updateProfile(validated)
  } catch (error: any) {
    if (error.errors) {
      error.errors.forEach((err: any) => {
        profileFormErrors.value[err.path[0]] = err.message
      })
    isUpdatingProfile.value = false
    }
  }
}

// Reset profile form
const resetProfileForm = () => {
  if (profile.value) {
    profileFormData.value = {
      firstName: profile.value.firstName || '',
      lastName: profile.value.lastName || '',
      avatar: profile.value.avatar || ''
    }
    // Reset image preview to original avatar
    imagePreview.value = profile.value.avatar || null
    selectedImage.value = null
  }
  profileFormErrors.value = {}
  imageError.value = ''
}

// Validate and submit password
const onPasswordSubmit = async () => {
  passwordFormErrors.value = {}

  try {
    const validated = passwordChangeSchema.parse(passwordFormData.value)
    changePassword(validated)
  } catch (error: any) {
    if (error.errors) {
      error.errors.forEach((err: any) => {
        passwordFormErrors.value[err.path[0]] = err.message
      })
    }
  }
}

// Reset password form
const resetPasswordForm = () => {
  passwordFormData.value = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  }
  passwordFormErrors.value = {}
}

// Update profile mutation
const { mutate: updateProfile, isPending: isUpdatingProfile } = useMutation({
  mutationFn: async (data: any) => {
    return await authStore.updateUserProfile(data)
  },
  onSuccess: () => {
    toast({
      title: 'Success',
      description: 'Profile updated successfully',
    })
    queryClient.invalidateQueries({ queryKey: ['profile', 'me'] })
    authStore.refreshUserProfile()
    // Clear selected image after successful update
    selectedImage.value = null
  },
  onError: (error: any) => {
    toast({
      title: 'Error',
      description: error.data?.message || 'Failed to update profile',
      variant: 'destructive'
    })
  }
})

// Change password mutation
const { mutate: changePassword, isPending: isChangingPassword } = useMutation({
  mutationFn: async (data: any) => {
    return await authStore.updatePassword(data)
  },
  onSuccess: () => {
    toast({
      title: 'Success',
      description: 'Password changed successfully',
    })
    resetPasswordForm()
  },
  onError: (error: any) => {
    toast({
      title: 'Error',
      description: error.data?.message || 'Failed to change password',
      variant: 'destructive'
    })
  }
})

// Format date helper
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

// Get entity type display
const getEntityType = () => {
  if (!profile.value) return null
  if (profile.value.student) return 'Student'
  if (profile.value.faculty) return 'Faculty'
  if (profile.value.guardian) return 'Guardian'
  return null
}
</script>

<template>
  <div class="space-y-6">
    <!-- Loading State -->
    <div v-if="profileLoading" class="flex items-center justify-center py-8">
      <Loader2 class="w-8 h-8 animate-spin text-primary" />
    </div>

    <!-- Content -->
    <div v-else-if="profile" class="space-y-6">
      <!-- Personal Information Section -->
      <Card>
        <CardHeader>
          <div class="flex items-center gap-2">
            <User class="w-5 h-5" />
            <CardTitle>Personal Information</CardTitle>
          </div>
          <CardDescription>
            Update your personal details and avatar
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form class="space-y-6" @submit.prevent="onProfileSubmit">
            <div class="space-y-2">
              <Label for="firstName">First Name</Label>
              <Input
                id="firstName"
                v-model="profileFormData.firstName"
                type="text"
                placeholder="John"
                :class="{ 'border-destructive': profileFormErrors.firstName }"
              />
              <p v-if="profileFormErrors.firstName" class="text-sm text-destructive">
                {{ profileFormErrors.firstName }}
              </p>
            </div>

            <div class="space-y-2">
              <Label for="lastName">Last Name</Label>
              <Input
                id="lastName"
                v-model="profileFormData.lastName"
                type="text"
                placeholder="Doe"
                :class="{ 'border-destructive': profileFormErrors.lastName }"
              />
              <p v-if="profileFormErrors.lastName" class="text-sm text-destructive">
                {{ profileFormErrors.lastName }}
              </p>
            </div>

            <div class="space-y-2">
              <Label>Avatar</Label>
              <div class="flex items-start gap-4">
                <!-- Image Preview -->
                <div v-if="imagePreview" class="flex-shrink-0">
                  <img
                    :src="imagePreview"
                    alt="Avatar preview"
                    class="rounded-lg w-32 h-32 object-cover border"
                  />
                </div>
                <div v-else class="flex-shrink-0 w-32 h-32 flex items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                  <ImageIcon class="w-12 h-12" />
                </div>

                <!-- File Upload Button -->
                <div class="flex-1 space-y-2">
                  <Button
                    type="button"
                    variant="outline"
                    as="label"
                    for="avatar-upload"
                    class="cursor-pointer"
                  >
                    Select Image
                    <input
                      id="avatar-upload"
                      type="file"
                      accept="image/*"
                      class="hidden"
                      @change="handleImageChange"
                    />
                  </Button>
                  <p class="text-sm text-muted-foreground">
                    Upload a profile picture (max 1MB)
                  </p>
                  <p v-if="imageError" class="text-sm text-destructive">
                    {{ imageError }}
                  </p>
                </div>
              </div>
            </div>

            <div class="flex gap-2">
              <Button type="submit" :disabled="isUpdatingProfile">
                <Loader2 v-if="isUpdatingProfile" class="w-4 h-4 mr-2 animate-spin" />
                {{ isUpdatingProfile ? 'Saving...' : 'Save Changes' }}
              </Button>
              <Button
                type="button"
                variant="outline"
                @click="resetProfileForm()"
              >
                Reset
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <!-- Account Information Section -->
      <Card>
        <CardHeader>
          <div class="flex items-center gap-2">
            <Info class="w-5 h-5" />
            <CardTitle>Account Information</CardTitle>
          </div>
          <CardDescription>
            Your account details and status
          </CardDescription>
        </CardHeader>
        <CardContent class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-sm font-medium text-muted-foreground">User Level</p>
              <p class="text-base font-semibold">{{ profile.userLevel?.name || 'N/A' }}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-muted-foreground">Status</p>
              <Badge
                :variant="profile.status === 'ACTIVE' ? 'default' : 'secondary'"
                class="mt-1"
              >
                {{ profile.status }}
              </Badge>
            </div>
            <div>
              <p class="text-sm font-medium text-muted-foreground">Account Created</p>
              <p class="text-base">{{ formatDate(profile.createdAt.toString()) }}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-muted-foreground">Account Email</p>
              <p class="text-base">{{ profile.email}}</p>
            </div>
            <div v-if="getEntityType()">
              <p class="text-sm font-medium text-muted-foreground">Linked As</p>
              <p class="text-base font-semibold">{{ getEntityType() }}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- Password Change Section -->
      <Card>
        <CardHeader>
          <div class="flex items-center gap-2">
            <Lock class="w-5 h-5" />
            <CardTitle>Change Password</CardTitle>
          </div>
          <CardDescription>
            Update your password to keep your account secure
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form class="space-y-6" @submit.prevent="onPasswordSubmit">
            <div class="space-y-2">
              <Label for="currentPassword">Current Password</Label>
              <Input
                id="currentPassword"
                v-model="passwordFormData.currentPassword"
                type="password"
                placeholder="Enter current password"
                :class="{ 'border-destructive': passwordFormErrors.currentPassword }"
              />
              <p v-if="passwordFormErrors.currentPassword" class="text-sm text-destructive">
                {{ passwordFormErrors.currentPassword }}
              </p>
            </div>

            <div class="space-y-2">
              <Label for="newPassword">New Password</Label>
              <Input
                id="newPassword"
                v-model="passwordFormData.newPassword"
                type="password"
                placeholder="Enter new password"
                :class="{ 'border-destructive': passwordFormErrors.newPassword }"
              />
              <p class="text-sm text-muted-foreground">
                Password must be at least 8 characters
              </p>
              <p v-if="passwordFormErrors.newPassword" class="text-sm text-destructive">
                {{ passwordFormErrors.newPassword }}
              </p>
            </div>

            <div class="space-y-2">
              <Label for="confirmPassword">Confirm New Password</Label>
              <Input
                id="confirmPassword"
                v-model="passwordFormData.confirmPassword"
                type="password"
                placeholder="Confirm new password"
                :class="{ 'border-destructive': passwordFormErrors.confirmPassword }"
              />
              <p v-if="passwordFormErrors.confirmPassword" class="text-sm text-destructive">
                {{ passwordFormErrors.confirmPassword }}
              </p>
            </div>

            <Button type="submit" :disabled="isChangingPassword">
              <Loader2 v-if="isChangingPassword" class="w-4 h-4 mr-2 animate-spin" />
              Change Password
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>

    <!-- Error/Empty State -->
    <div v-else class="flex items-center justify-center py-8">
      <p class="text-muted-foreground">Unable to load profile</p>
    </div>
  </div>
</template>
