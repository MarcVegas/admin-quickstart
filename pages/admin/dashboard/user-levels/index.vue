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
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { CirclePlus, Shield, Loader2 } from 'lucide-vue-next'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { useToast } from '@/components/ui/toast/use-toast'
import { userLevelSchema } from '@/lib/validations/user'
import { createColumns } from '~/components/datatable/utils'
import { RESOURCES, getAllResourceNames } from '@/lib/permissions/resources'
import { PermissionAction } from '@prisma/client'
import type { UserLevel } from '@prisma/client'
import type { MenuItem } from '~/stores/types'
import { FORM_MODE } from '~/stores/types'

const userLevelsStore = useUserLevelsStore()
const queryClient = useQueryClient()
const { toast } = useToast()

// Permission checks
const { canCreate, canEdit, canDelete } = usePermissions()

const isLevelDialogOpen = ref(false)
const formMode = ref(FORM_MODE.ADD)
const selectedPermissions = ref<string[]>([])

// Computed property for checking permissions - better reactivity
const isPermissionSelected = computed(() => {
  return (resource: string, action: string) => {
    const key = `${resource}:${action}`
    return selectedPermissions.value.includes(key)
  }
})

// Queries
const { isLoading, data: userLevels } = useQuery({
  queryKey: ['userLevels'],
  queryFn: () => userLevelsStore.getUserLevels(),
})

// Mutations
const { mutate, isPending } = useMutation({
  mutationFn: async (formValues: any) => {
    console.log('🚀 Starting mutation with form values:', formValues)
    console.log('🚀 Selected permissions:', selectedPermissions.value)

    // Convert selected permissions to array
    const permissions = selectedPermissions.value.map(key => {
      const [resource, action] = key.split(':')
      return { resource, action }
    })
    console.log('🚀 Converted permissions:', permissions)

    if (formMode.value === FORM_MODE.EDIT) {
      console.log('✏️ EDIT mode - Updating user level and permissions')
      // Update level first
      await userLevelsStore.updateUserLevel({
        id: formValues.id,
        name: formValues.name,
        description: formValues.description
      })
      // Then update permissions
      return userLevelsStore.updateLevelPermissions(formValues.id, permissions)
    }
    console.log('➕ ADD mode - Creating new user level with permissions')
    const payload = {
      name: formValues.name,
      description: formValues.description,
      permissions
    }
    console.log('➕ Payload being sent:', payload)
    return userLevelsStore.createUserLevel(payload)
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['userLevels'] })
    isLevelDialogOpen.value = false
    resetForm()
    selectedPermissions.value = []
  },
})

const { mutate: deleteMutation } = useMutation({
  mutationFn: (id: number) => userLevelsStore.deleteUserLevel(id),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['userLevels'] })
  },
})

// Columns
const columns = computed(() => {
  if (userLevels.value && userLevels.value.length > 0) {
    return createColumns<UserLevel>(
      userLevels.value[0],
      {
        excludeFields: ['id','permissions','_coint'],
        fieldOptions: {
          name: {
            header: 'Name',
            enableSorting: true,
          },
          description: {
            header: 'Description',
            enableSorting: false,
          },
          isSystemLevel: {
            header: 'System Level',
            enableSorting: true,
          },
        },
      }
    )
  }
})

// Filter menu items based on permissions
const menuItems = computed<MenuItem[]>(() => {
  const items: MenuItem[] = []

  if (canEdit('users')) {
    items.push({ label: 'Edit', value: 'edit' })
    items.push({ label: 'Manage Permissions', value: 'permissions' })
  }

  if (canDelete('users')) {
    //@ts-expect-error
    items.push({ separator: true })
    items.push({ label: 'Delete', value: 'delete', shortcut: '⌘⌫' })
  }

  return items
})

// Form
const formSchema = toTypedSchema(userLevelSchema)

const { handleSubmit, resetForm } = useForm({
  validationSchema: formSchema,
})

const onSubmit = handleSubmit((values) => {
  mutate(values)
})

const openEditDialog = async (level: any) => {
  formMode.value = FORM_MODE.EDIT

  // Load permissions for this level BEFORE opening dialog
  const levelWithPermissions = await userLevelsStore.getUserLevelById(level.id)
  console.log('📥 Fetched level with permissions:', levelWithPermissions)
  console.log('📥 Permissions array:', levelWithPermissions?.permissions)

  // Populate selected permissions - use a new array reference to trigger reactivity
  const newPermissions: string[] = []
  if (levelWithPermissions?.permissions) {
    levelWithPermissions.permissions.forEach((p: any) => {
      const key = `${p.resource}:${p.action}`
      console.log('🔑 Creating permission key:', key, 'from', p)
      newPermissions.push(key)
    })
  }

  // Assign the new array to trigger reactivity
  selectedPermissions.value = newPermissions
  console.log('✅ Selected permissions after population:', selectedPermissions.value)
  console.log('✅ Array length:', selectedPermissions.value.length)

  resetForm({
    values: {
      id: level.id,
      name: level.name,
      description: level.description || '',
    }
  })

  // Open dialog AFTER everything is populated
  await nextTick()
  isLevelDialogOpen.value = true
}

const openAddDialog = () => {
  formMode.value = FORM_MODE.ADD
  selectedPermissions.value = []
  isLevelDialogOpen.value = true
  resetForm()
}

const handleAction = ({ action, row }: { action: string; row: any }) => {
  switch (action) {
    case 'edit':
    case 'permissions':
      openEditDialog(row)
      break
    case 'delete':
      if (row.isSystemLevel) {
        toast({
          title: 'Cannot Delete',
          description: 'System-level user levels cannot be deleted.',
          variant: 'destructive'
        })
        return
      }
      deleteMutation(row.id)
      break
  }
}

const togglePermission = (resource: string, action: string) => {
  const key = `${resource}:${action}`
  const currentPermissions = [...selectedPermissions.value]
  const index = currentPermissions.indexOf(key)
  console.log(`🔄 Toggle permission ${key}, current index:`, index, 'current selected:', currentPermissions)

  if (index > -1) {
    currentPermissions.splice(index, 1)
    console.log(`❌ Removed ${key}`)
  } else {
    currentPermissions.push(key)
    console.log(`✅ Added ${key}`)
  }

  // Assign new array to trigger reactivity
  selectedPermissions.value = currentPermissions
  console.log('📋 After toggle:', selectedPermissions.value)
}

const toggleAllForResource = (resource: string) => {
  console.log(`🔄 Toggle all for resource: ${resource}`)
  const resourceDef = RESOURCES[resource]
  if (!resourceDef) {
    console.log(`❌ Resource definition not found for ${resource}`)
    return
  }

  console.log(`📋 Available actions for ${resource}:`, resourceDef.availableActions)
  console.log(`📋 Current selected permissions:`, selectedPermissions.value)

  // Create a copy of the current permissions
  let currentPermissions = [...selectedPermissions.value]

  const allSelected = resourceDef.availableActions.every(action =>
    currentPermissions.includes(`${resource}:${action}`)
  )
  console.log(`🔍 All selected for ${resource}:`, allSelected)

  if (allSelected) {
    // Remove all
    console.log(`❌ Removing all permissions for ${resource}`)
    resourceDef.availableActions.forEach(action => {
      const key = `${resource}:${action}`
      const index = currentPermissions.indexOf(key)
      if (index > -1) {
        currentPermissions.splice(index, 1)
        console.log(`❌ Removed ${key}`)
      }
    })
  } else {
    // Add all
    console.log(`✅ Adding all permissions for ${resource}`)
    resourceDef.availableActions.forEach(action => {
      const key = `${resource}:${action}`
      if (!currentPermissions.includes(key)) {
        currentPermissions.push(key)
        console.log(`✅ Added ${key}`)
      }
    })
  }

  // Assign new array to trigger reactivity
  selectedPermissions.value = currentPermissions
  console.log(`📋 After toggle all, selected permissions:`, selectedPermissions.value)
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
          User Levels
        </h2>
        <p class="text-muted-foreground">
          Manage user level templates and permissions
        </p>
      </div>
      <div class="flex items-center space-x-2">
        <Button v-if="canCreate('users')" @click="openAddDialog">
          <CirclePlus class="w-4 h-4" />
          Add User Level
        </Button>
      </div>
    </div>
    <div>
      <p v-if="isLoading">Loading...</p>
      <DataTable
        v-else-if="userLevels && userLevels.length > 0 && columns"
        :columns="columns"
        :data="userLevels"
        :search-columns="['name']"
        search-placeholder="Search user levels..."
        :menu-items="menuItems.value"
        @action="handleAction"
      />
      <div v-else class="rounded-md w-full py-40 border-dotted border-4 border-slate-500 flex items-center justify-center">
        <span class="text-2xl">No user levels available</span>
      </div>
    </div>
  </div>

  <Dialog v-model:open="isLevelDialogOpen">
    <DialogContent class="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>{{ formMode === FORM_MODE.ADD ? 'Add User Level' : 'Edit User Level' }}</DialogTitle>
        <DialogDescription>
          {{ formMode === FORM_MODE.ADD ? 'Create a new user level template' : 'Update user level and permissions' }}
        </DialogDescription>
      </DialogHeader>
      <form class="space-y-4" @submit.prevent="onSubmit">
        <FormField v-slot="{ componentField }" name="name">
          <FormItem>
            <FormLabel>Name</FormLabel>
            <FormControl>
              <Input type="text" v-bind="componentField" />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>

        <FormField v-slot="{ componentField }" name="description">
          <FormItem>
            <FormLabel>Description</FormLabel>
            <FormControl>
              <Textarea v-bind="componentField" />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>

        <!-- Permissions Matrix -->
        <div class="border-t pt-4">
          <h4 class="text-sm font-medium mb-3 flex items-center gap-2">
            <Shield class="w-4 h-4" />
            Permissions
          </h4>
          <div class="space-y-4 max-h-[400px] overflow-y-auto pr-2">
            <div v-for="resource in getAllResourceNames()" :key="resource" class="border rounded-lg p-3">
              <div class="flex items-center justify-between mb-2">
                <Label class="font-semibold">{{ RESOURCES[resource].label }}</Label>
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  @click="toggleAllForResource(resource)"
                >
                  Toggle All
                </Button>
              </div>
              <p class="text-xs text-muted-foreground mb-3">{{ RESOURCES[resource].description }}</p>
              <div class="flex flex-wrap gap-3">
                <div
                  v-for="action in RESOURCES[resource].availableActions"
                  :key="action"
                  class="flex items-center space-x-2"
                >
                  <Checkbox
                    :id="`${resource}-${action}`"
                    :model-value="isPermissionSelected(resource, action)"
                    @update:model-value="(checked) => togglePermission(resource, action)"
                  />
                  <Label :for="`${resource}-${action}`" class="text-sm cursor-pointer">
                    {{ action.replace('_', ' ') }}
                  </Label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" type="button" @click="isLevelDialogOpen = false" :disabled="isPending">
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
</template>
