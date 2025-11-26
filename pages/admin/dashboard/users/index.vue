<script setup lang="ts">
import DataTable from '~/components/datatable/DataTable.vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CirclePlus, Shield, UserCog, Loader2, Plus, X, Check } from 'lucide-vue-next'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { useToast } from '@/components/ui/toast/use-toast'
import { userProfileSchema, passwordResetSchema } from '@/lib/validations/user'
import { createColumns } from '~/components/datatable/utils'
import type { UserProfile, PermissionAction } from '@prisma/client'
import type { MenuItem } from '~/stores/types'
import { FORM_MODE } from '~/stores/types'
import { RESOURCES } from '@/lib/permissions/resources'

const usersStore = useUsersStore()
const userLevelsStore = useUserLevelsStore()
const studentStore = useStudentStore()
const facultyStore = useFacultyStore()
const guardianStore = useGuardianStore()
const permissionsStore = usePermissionsStore()

const queryClient = useQueryClient()
const { toast } = useToast()

// Permission checks
const { canCreate, canEdit, canDelete } = usePermissions()

const isUserDialogOpen = ref(false)
const isPasswordResetDialogOpen = ref(false)
const selectedUser = ref<any>(null)
const formMode = ref(FORM_MODE.ADD)

// Queries
const { isLoading, data: users } = useQuery({
  queryKey: ['users'],
  queryFn: () => usersStore.getUsers(),
})

const { data: userLevels } = useQuery({
  queryKey: ['userLevels'],
  queryFn: () => userLevelsStore.getUserLevels(),
})

const { data: students } = useQuery({
  queryKey: ['students'],
  queryFn: () => studentStore.getStudents(),
})

const { data: faculty } = useQuery({
  queryKey: ['faculty'],
  queryFn: () => facultyStore.getFaculties(),
})

const { data: guardians } = useQuery({
  queryKey: ['guardians'],
  queryFn: () => guardianStore.getGuardians(),
})

// Mutations
const { mutate, isPending } = useMutation({
  mutationFn: (formValues: any) => {
    const userData = {
      email: formValues.email,
      password: formValues.password,
      firstName: formValues.firstName,
      lastName: formValues.lastName,
      userLevelId: formValues.userLevelId,
      avatar: formValues.avatar || null,
      status: formValues.status,
      studentId: formValues.studentId || null,
      facultyId: formValues.facultyId || null,
      guardianId: formValues.guardianId || null,
    }

    if (formMode.value === FORM_MODE.EDIT) {
      return usersStore.updateUser({ ...userData, id: formValues.id })
    }
    return usersStore.createUser(userData)
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['users'] })
    isUserDialogOpen.value = false
    resetForm()
  },
})

const { mutate: deleteMutation } = useMutation({
  mutationFn: (id: number) => usersStore.deleteUser(id),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['users'] })
  },
})

// Password reset form
const passwordResetFormSchema = toTypedSchema(passwordResetSchema)
const { handleSubmit: handlePasswordResetSubmit, resetForm: resetPasswordResetForm } = useForm({
  validationSchema: passwordResetFormSchema,
})

const { mutate: resetPasswordMutation, isPending: isResettingPassword } = useMutation({
  mutationFn: ({ userId, newPassword }: { userId: number; newPassword: string }) =>
    usersStore.resetUserPassword(userId, newPassword),
  onSuccess: () => {
    toast({
      title: 'Success',
      description: 'Password reset successfully'
    })
    isPasswordResetDialogOpen.value = false
    resetPasswordResetForm()
  },
  onError: (error: any) => {
    toast({
      title: 'Error',
      description: error.data?.message || 'Failed to reset password',
      variant: 'destructive'
    })
  }
})

const onPasswordReset = handlePasswordResetSubmit((values) => {
  if (selectedUser.value) {
    resetPasswordMutation({
      userId: selectedUser.value.id,
      newPassword: values.newPassword
    })
  }
})

// Permission overrides state
const userPermissions = ref<any>(null)
const permissionOverrides = ref<Map<string, boolean>>(new Map())
const showOnlyOverrides = ref(false)
const isSavingPermissions = ref(false)
const isLoadingPermissions = ref(false)

// Reset permissions when dialog closes
watch(isUserDialogOpen, (isOpen) => {
  if (!isOpen) {
    userPermissions.value = null
    permissionOverrides.value.clear()
    showOnlyOverrides.value = false
  }
})

// Load user permissions when opening edit dialog
watch(() => [isUserDialogOpen.value, formMode.value, selectedUser.value?.id], async ([isOpen, mode, userId]) => {
  if (isOpen && mode === FORM_MODE.EDIT && userId) {
    await loadUserPermissions(userId as number)
  }
})

async function loadUserPermissions(userId: number) {
  isLoadingPermissions.value = true
  try {
    const perms = await permissionsStore.getUserPermissions(userId)
    userPermissions.value = perms

    // Build override map from user overrides
    permissionOverrides.value.clear()
    if (perms?.userOverrides && Array.isArray(perms.userOverrides)) {
      perms.userOverrides.forEach((override: any) => {
        const key = `${override.resource}:${override.action}`
        permissionOverrides.value.set(key, override.granted)
      })
    }
  } catch (error) {
    console.error('Error loading user permissions:', error)
    toast({
      title: 'Error',
      description: 'Failed to load user permissions',
      variant: 'destructive'
    })
  } finally {
    isLoadingPermissions.value = false
  }
}

function hasBasePermission(resource: string, action: PermissionAction): boolean {
  if (!userPermissions.value?.levelPermissions) return false
  return userPermissions.value.levelPermissions.some(
    (p: any) => p.resource === resource && p.action === action
  )
}

function getOverrideState(resource: string, action: PermissionAction): boolean | undefined {
  const key = `${resource}:${action}`
  return permissionOverrides.value.get(key)
}

function toggleOverride(resource: string, action: PermissionAction) {
  const key = `${resource}:${action}`
  const currentState = permissionOverrides.value.get(key)
  const baseGranted = hasBasePermission(resource, action)

  if (currentState === undefined) {
    // No override - add grant override (opposite of base)
    permissionOverrides.value.set(key, !baseGranted)
  } else if (currentState !== baseGranted) {
    // Override differs from base - set to match base (effectively removing override behavior)
    permissionOverrides.value.set(key, baseGranted)
  } else {
    // Override matches base - remove it
    permissionOverrides.value.delete(key)
  }
}

function removeOverride(resource: string, action: PermissionAction) {
  const key = `${resource}:${action}`
  permissionOverrides.value.delete(key)
}

function resetAllOverrides() {
  permissionOverrides.value.clear()
}

async function savePermissionOverrides() {
  if (!selectedUser.value) return

  isSavingPermissions.value = true
  try {
    const overrides = Array.from(permissionOverrides.value.entries())
      .map(([key, granted]) => {
        const [resource, action] = key.split(':')
        return { resource, action: action as PermissionAction, granted }
      })

    await permissionsStore.bulkUpdateOverrides(selectedUser.value.id, overrides)

    toast({
      title: 'Success',
      description: 'Permission overrides updated successfully'
    })

    // Reload permissions
    await loadUserPermissions(selectedUser.value.id)
  } catch (error: any) {
    toast({
      title: 'Error',
      description: error.data?.message || 'Failed to update permission overrides',
      variant: 'destructive'
    })
  } finally {
    isSavingPermissions.value = false
  }
}

const overrideCount = computed(() => {
  return permissionOverrides.value.size
})

const filteredResources = computed(() => {
  if (!showOnlyOverrides.value) {
    return Object.values(RESOURCES)
  }

  // Show only resources that have overrides
  return Object.values(RESOURCES).filter(resource => {
    return resource.availableActions.some(action => {
      const key = `${resource.name}:${action}`
      return permissionOverrides.value.has(key)
    })
  })
})

// Columns
const columns = computed(() => {
  if (users.value && users.value.length > 0) {
    return createColumns<UserProfile>(
      users.value[0],
      {
        excludeFields: ['id', 'supabaseId', 'avatar', 'preferences', 'createdAt', 'updatedAt', 'studentId', 'facultyId', 'guardianId', 'student', 'faculty', 'guardian', 'userLevel', 'permissions'],
        fieldOptions: {
          email: {
            header: 'Email',
            enableSorting: true,
          },
          firstName: {
            header: 'First Name',
            enableSorting: true,
          },
          lastName: {
            header: 'Last Name',
            enableSorting: true,
          },
          userLevelId: {
            header: 'User Level',
            enableSorting: true,
          },
          status: {
            header: 'Status',
            enableSorting: true,
          },
        },
      }
    )
  }
})

const filterOptions = computed(() => ({
  status: [
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Inactive', value: 'INACTIVE' },
    { label: 'Suspended', value: 'SUSPENDED' },
    { label: 'Pending', value: 'PENDING' },
  ],
  userLevelId: userLevels.value?.map(level => ({
    label: level.name,
    value: level.id
  })) || []
}))

const facetedFilterColumns = ['status', 'userLevelId']
const viewOptionsColumns = ['email', 'firstName', 'lastName', 'status']

// Filter menu items based on permissions
const menuItems = computed<MenuItem[]>(() => {
  const items: MenuItem[] = []

  if (canEdit('users')) {
    items.push({ label: 'Edit', value: 'edit' })
    items.push({ label: 'Reset Password', value: 'reset-password' })
  }

  if (canDelete('users')) {
    //@ts-expect-error
    items.push({ separator: true })
    items.push({ label: 'Delete', value: 'delete', shortcut: '⌘⌫' })
  }

  return items
})

// Form
const formSchema = toTypedSchema(userProfileSchema)

const { handleSubmit, resetForm, setFieldValue } = useForm({
  validationSchema: formSchema,
  initialValues: {
    status: 'ACTIVE',
  },
})

const selectedEntityType = ref<'student' | 'faculty' | 'guardian' | null>(null)

watch(selectedEntityType, (newType) => {
  setFieldValue('studentId', null)
  setFieldValue('facultyId', null)
  setFieldValue('guardianId', null)
})

const onSubmit = handleSubmit((values) => {
  mutate(values)
})

const openEditDialog = (user: any) => {
  formMode.value = FORM_MODE.EDIT
  isUserDialogOpen.value = true

  // Determine entity type
  if (user.studentId) selectedEntityType.value = 'student'
  else if (user.facultyId) selectedEntityType.value = 'faculty'
  else if (user.guardianId) selectedEntityType.value = 'guardian'
  else selectedEntityType.value = null

  resetForm({
    values: {
      //@ts-expect-error
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      userLevelId: user.userLevelId,
      avatar: user.avatar,
      status: user.status,
      studentId: user.studentId,
      facultyId: user.facultyId,
      guardianId: user.guardianId,
    }
  })
}

const openAddDialog = () => {
  formMode.value = FORM_MODE.ADD
  selectedEntityType.value = null
  isUserDialogOpen.value = true
  resetForm()
}

const handleAction = ({ action, row }: { action: string; row: any }) => {
  switch (action) {
    case 'edit':
      openEditDialog(row)
      break
    case 'delete':
      deleteMutation(row.id)
      break
    case 'reset-password':
      selectedUser.value = row
      resetPasswordResetForm()
      isPasswordResetDialogOpen.value = true
      break
  }
}

definePageMeta({
  layout: 'dashboard-default'
})
</script>

<template>
  <div class="hidden h-full flex-1 flex-col space-y-8 p-8 md:flex">
    <div class="flex items-center justify-between space-y-2">
      <div>
        <h2 class="text-2xl font-bold tracking-tight">
          User Management
        </h2>
        <p class="text-muted-foreground">
          Manage user accounts and permissions
        </p>
      </div>
      <div class="flex items-center space-x-2">
        <Button v-if="canCreate('users')" @click="openAddDialog">
          <CirclePlus class="w-4 h-4" />
          Add User
        </Button>
      </div>
    </div>
    <div>
      <p v-if="isLoading">Loading...</p>
      <DataTable
        v-else-if="users && users.length > 0 && columns"
        :columns="columns"
        :data="users"
        :faceted-filter-columns="facetedFilterColumns"
        :view-options-columns="viewOptionsColumns"
        :filter-options="filterOptions"
        :search-columns="['firstName', 'lastName', 'email']"
        search-placeholder="Search users..."
        :menu-items="menuItems.value"
        @action="handleAction"
      />
      <div v-else class="rounded-md w-full py-40 border-dotted border-4 border-slate-500 flex items-center justify-center">
        <span class="text-2xl">No users available</span>
      </div>
    </div>
  </div>

  <Dialog v-model:open="isUserDialogOpen">
    <DialogContent class="sm:max-w-[600px]">
      <DialogHeader>
        <DialogTitle>{{ formMode === FORM_MODE.ADD ? 'Add User' : 'Edit User' }}</DialogTitle>
        <DialogDescription>
          {{ formMode === FORM_MODE.ADD ? 'Create a new user account' : 'Update user account details' }}
        </DialogDescription>
      </DialogHeader>
      <form class="space-y-4" @submit.prevent="onSubmit">
        <FormField v-slot="{ componentField }" name="email">
          <FormItem>
            <FormLabel>Email</FormLabel>
            <FormControl>
              <Input type="email" v-bind="componentField" :disabled="formMode === FORM_MODE.EDIT" />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>

        <FormField v-if="formMode === FORM_MODE.ADD" v-slot="{ componentField }" name="password">
          <FormItem>
            <FormLabel>Password</FormLabel>
            <FormControl>
              <Input type="password" v-bind="componentField" />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>

        <div class="grid grid-cols-2 gap-4">
          <FormField v-slot="{ componentField }" name="firstName">
            <FormItem>
              <FormLabel>First Name</FormLabel>
              <FormControl>
                <Input type="text" v-bind="componentField" />
              </FormControl>
              <FormMessage />
            </FormItem>
          </FormField>

          <FormField v-slot="{ componentField }" name="lastName">
            <FormItem>
              <FormLabel>Last Name</FormLabel>
              <FormControl>
                <Input type="text" v-bind="componentField" />
              </FormControl>
              <FormMessage />
            </FormItem>
          </FormField>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <FormField v-slot="{ componentField }" name="userLevelId">
            <FormItem>
              <FormLabel>User Level</FormLabel>
              <Select v-bind="componentField">
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select user level" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectGroup v-if="userLevels">
                    <SelectItem v-for="level in userLevels" :key="level.id" :value="level.id">
                      {{ level.name }}
                    </SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          </FormField>

          <FormField v-slot="{ componentField }" name="status">
            <FormItem>
              <FormLabel>Status</FormLabel>
              <Select v-bind="componentField">
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="INACTIVE">Inactive</SelectItem>
                    <SelectItem value="SUSPENDED">Suspended</SelectItem>
                    <SelectItem value="PENDING">Pending</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          </FormField>
        </div>

        <!-- Link to existing entity -->
        <div class="border-t pt-4">
          <h4 class="text-sm font-medium mb-3">Link to Existing Record (Optional)</h4>
          <div class="space-y-3">
            <Select v-model="selectedEntityType">
              <SelectTrigger>
                <SelectValue placeholder="Select entity type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem :value="null">None</SelectItem>
                <SelectItem value="student">Student</SelectItem>
                <SelectItem value="faculty">Faculty</SelectItem>
                <SelectItem value="guardian">Guardian</SelectItem>
              </SelectContent>
            </Select>

            <FormField v-if="selectedEntityType === 'student'" v-slot="{ componentField }" name="studentId">
              <FormItem>
                <Select v-bind="componentField">
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select student" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectGroup v-if="students">
                      <SelectItem v-for="student in students" :key="student.id" :value="student.id">
                        {{ student.firstName }} {{ student.lastName }}
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            </FormField>

            <FormField v-if="selectedEntityType === 'faculty'" v-slot="{ componentField }" name="facultyId">
              <FormItem>
                <Select v-bind="componentField">
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select faculty" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectGroup v-if="faculty">
                      <SelectItem v-for="fac in faculty" :key="fac.id" :value="fac.id">
                        {{ fac.firstName }} {{ fac.lastName }}
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            </FormField>

            <FormField v-if="selectedEntityType === 'guardian'" v-slot="{ componentField }" name="guardianId">
              <FormItem>
                <Select v-bind="componentField">
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select guardian" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectGroup v-if="guardians">
                      <SelectItem v-for="guardian in guardians" :key="guardian.id" :value="guardian.id">
                        {{ guardian.firstName }} {{ guardian.lastName }}
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            </FormField>
          </div>
        </div>

        <!-- Permission Overrides Section (Only in Edit Mode) -->
        <Accordion v-if="formMode === FORM_MODE.EDIT" type="single" collapsible class="w-full border-t pt-4">
          <AccordionItem value="permissions">
            <AccordionTrigger>
              <div class="flex items-center gap-2">
                <Shield class="w-4 h-4" />
                Permission Overrides
                <Badge v-if="overrideCount > 0" variant="secondary" class="ml-2">
                  {{ overrideCount }}
                </Badge>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div class="space-y-4">
                <!-- Header with controls -->
                <div class="flex items-center justify-between">
                  <div class="text-sm text-muted-foreground">
                    Base Level: <span class="font-semibold">{{ userPermissions?.userLevel?.name || 'Loading...' }}</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <label class="flex items-center gap-2 text-sm">
                      <Checkbox v-model:checked="showOnlyOverrides" />
                      Show only overrides
                    </label>
                    <Button
                      v-if="overrideCount > 0"
                      variant="outline"
                      size="sm"
                      @click="resetAllOverrides"
                      type="button"
                    >
                      Reset All
                    </Button>
                  </div>
                </div>

                <!-- Permissions list -->
                <ScrollArea class="h-[400px] rounded-md border p-4">
                  <div v-if="isLoadingPermissions" class="flex items-center justify-center py-8">
                    <Loader2 class="w-6 h-6 animate-spin text-primary" />
                  </div>
                  <div v-else-if="userPermissions" class="space-y-6">
                    <div v-for="resource in filteredResources" :key="resource.name" class="space-y-2">
                      <h4 class="text-sm font-semibold">{{ resource.label }}</h4>
                      <div class="grid grid-cols-2 gap-2 pl-4">
                        <div
                          v-for="action in resource.availableActions"
                          :key="`${resource.name}:${action}`"
                          class="flex items-center gap-2"
                        >
                          <Checkbox
                            :checked="hasBasePermission(resource.name, action)"
                            disabled
                            class="opacity-50"
                          />
                          <span class="text-sm text-muted-foreground">{{ action }}</span>

                          <!-- Override indicator/button -->
                          <div class="ml-auto flex items-center gap-1">
                            <template v-if="getOverrideState(resource.name, action) !== undefined">
                              <Badge
                                :variant="getOverrideState(resource.name, action) ? 'default' : 'destructive'"
                                class="text-xs cursor-pointer"
                                @click="toggleOverride(resource.name, action)"
                              >
                                <template v-if="getOverrideState(resource.name, action)">
                                  <Check class="w-3 h-3 mr-1" />
                                  Granted
                                </template>
                                <template v-else>
                                  <X class="w-3 h-3 mr-1" />
                                  Revoked
                                </template>
                              </Badge>
                              <Button
                                variant="ghost"
                                size="sm"
                                class="h-6 w-6 p-0"
                                @click="removeOverride(resource.name, action)"
                                type="button"
                              >
                                <X class="w-3 h-3" />
                              </Button>
                            </template>
                            <Button
                              v-else
                              variant="ghost"
                              size="sm"
                              class="h-6 w-6 p-0"
                              @click="toggleOverride(resource.name, action)"
                              type="button"
                            >
                              <Plus class="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div v-if="filteredResources.length === 0" class="text-center py-8 text-muted-foreground">
                      No overrides to display
                    </div>
                  </div>
                </ScrollArea>

                <!-- Save button for permissions -->
                <div v-if="overrideCount > 0" class="flex justify-end">
                  <Button
                    @click="savePermissionOverrides"
                    :disabled="isSavingPermissions"
                    type="button"
                    variant="secondary"
                  >
                    <Loader2 v-if="isSavingPermissions" class="w-4 h-4 mr-2 animate-spin" />
                    Save Permission Overrides
                  </Button>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <DialogFooter>
          <Button variant="outline" type="button" @click="isUserDialogOpen = false" :disabled="isPending">
            Cancel
          </Button>
          <Button type="submit" :disabled="isPending">
            <Loader2 v-if="isPending" class="w-4 h-4 mr-2 animate-spin" />
            {{ isPending ? 'Saving...' : 'Save' }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>

  <!-- Password Reset Dialog -->
  <Dialog v-model:open="isPasswordResetDialogOpen">
    <DialogContent class="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Reset Password</DialogTitle>
        <DialogDescription>
          Set a new password for {{ selectedUser?.firstName }} {{ selectedUser?.lastName }} ({{ selectedUser?.email }})
        </DialogDescription>
      </DialogHeader>
      <form class="space-y-4" @submit.prevent="onPasswordReset">
        <FormField v-slot="{ componentField }" name="newPassword">
          <FormItem>
            <FormLabel>New Password</FormLabel>
            <FormControl>
              <Input type="password" placeholder="Enter new password" v-bind="componentField" />
            </FormControl>
            <FormDescription>
              Password must be at least 8 characters
            </FormDescription>
            <FormMessage />
          </FormItem>
        </FormField>

        <FormField v-slot="{ componentField }" name="confirmPassword">
          <FormItem>
            <FormLabel>Confirm Password</FormLabel>
            <FormControl>
              <Input type="password" placeholder="Confirm new password" v-bind="componentField" />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>

        <DialogFooter>
          <Button variant="outline" type="button" @click="isPasswordResetDialogOpen = false" :disabled="isResettingPassword">
            Cancel
          </Button>
          <Button type="submit" :disabled="isResettingPassword">
            <Loader2 v-if="isResettingPassword" class="w-4 h-4 mr-2 animate-spin" />
            Reset Password
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
