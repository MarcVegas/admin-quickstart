<script lang="ts">
export const description
    = 'A sidebar that collapses to icons.'
export const iframeHeight = '800px'
export const containerClass = 'w-full h-full'
</script>

<script setup lang="ts">
import type { SidebarProps } from '@/components/ui/sidebar'
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Separator } from '@/components/ui/separator'
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarRail
} from '@/components/ui/sidebar'
import Toaster from '@/components/ui/toast/Toaster.vue'
import NavMain from '~/components/dashboard/NavMain.vue'
import NavProjects from '~/components/dashboard/NavProjects.vue'
import NavUser from '~/components/dashboard/NavUser.vue'
import NavSecondary from '~/components/dashboard/NavSecondary.vue'
import TeamSwitcher from '~/components/dashboard/TeamSwitcher.vue'

import {
    AudioWaveform,
    BookOpen,
    Bot,
    Command,
    Frame,
    GalleryVerticalEnd,
    Map,
    PieChart,
    Settings,
    SquareTerminal,
    PanelTop,
    Rss,
    LifeBuoy,
    Send,
    User,
    School,
    GraduationCap,
    MessageSquare,
    Contact,
    Shield,
    Users,
    Building2,
    Images
} from 'lucide-vue-next'
import { usePermissions } from '@/composables/usePermissions'
import { useAuthStore } from '@/stores/auth'
import { getResourceForRoute } from '@/lib/permissions/resources'

const props = withDefaults(defineProps<SidebarProps>(), {
    collapsible: 'icon',
})

const { canView } = usePermissions()
const authStore = useAuthStore()

// Fetch current user profile
const { data: profile, isLoading: profileLoading } = useQuery({
  queryKey: ['profile', 'me'],
  queryFn: async () => {
    const response = await authStore.loadUserProfile()
    return response
  }
})

const navUser = computed(() => {
  return {
    name: profileLoading.value ? 'Loading...' : `${profile.value?.firstName} ${profile.value?.lastName}`,
    email: profileLoading.value ? 'Loading...' : profile.value?.email,
    avatar: profileLoading.value ? 'https://avatar.iran.liara.run/public/34' : profile.value?.avatar || 'https://avatar.iran.liara.run/public/34',
  }
})

// This is sample data.
const data = {
    user: {
        name: profileLoading.value ? 'Loading...' : `${profile.value?.firstName} ${profile.value?.lastName}`,
        email: profileLoading.value ? 'Loading...' : profile.value?.email,
        avatar: profileLoading.value ? 'https://avatar.iran.liara.run/public/34' : profile.value?.avatar || 'https://avatar.iran.liara.run/public/34',
    },
    teams: [
        {
            name: 'Admin QuickStart',
            logo: GalleryVerticalEnd,
            plan: 'Enterprise',
        }
    ],
    navMain: [
        {
            title: 'General Analytics',
            url: '#',
            icon: PieChart,
            isActive: true,
        }
    ],
    navSecondary: [
    {
      title: 'Feedback',
      url: '#',
      icon: Send,
    },
  ],
    projects: [
        {
            name: 'CMS',
            url: '/admin/dashboard/cms/v2',
            icon: Rss,
            items: [
                {
                    title: 'Create Post',
                    url: '#',
                },
                {
                    title: 'Drafts',
                    url: '#',
                }
            ]
        },
        {
            name: 'Asset Library',
            url: '/admin/dashboard/asset-library',
            icon: Images,
        },
        {
            name: 'User Management',
            url: '/admin/dashboard/users',
            icon: Users,
        },
        {
            name: 'User Levels',
            url: '/admin/dashboard/user-levels',
            icon: Shield,
        },
        {
            name: 'Settings',
            url: '/admin/dashboard/setting',
            icon: Settings,
        }
    ],
}

// Filter projects based on user permissions
const filteredProjects = computed(() => {
  if (!authStore.userProfile) return []

  return data.projects.filter(project => {
    const resource = getResourceForRoute(project.url)

    // If no resource mapping exists, show the item (e.g., Support, Feedback)
    if (!resource) return true

    // Otherwise check VIEW permission
    return canView(resource)
  })
})

// Filter navMain based on user permissions
const filteredNavMain = computed(() => {
  if (!authStore.userProfile) return []

  return data.navMain.filter(navItem => {
    // If navItem has a direct URL, check its permissions
    if (navItem.url && navItem.url !== '#') {
      const resource = getResourceForRoute(navItem.url)
      if (resource && !canView(resource)) return false
    }

    // If navItem has sub-items, filter them
    if (navItem.items && navItem.items.length > 0) {
      const filteredItems = navItem.items.filter(item => {
        const resource = getResourceForRoute(item.url)
        if (!resource) return true
        return canView(resource)
      })

      // Only show parent if it has visible items
      return filteredItems.length > 0
    }

    // Show items without URLs or resource mappings
    return true
  })
})
</script>

<template>
    <SidebarProvider>
        <Sidebar v-bind="props" class=" bg-blue-500 text-white">
            <SidebarHeader>
                <TeamSwitcher :teams="data.teams" />
            </SidebarHeader>
            <SidebarContent>
                <NavMain :items="filteredNavMain" />
                <NavProjects :projects="filteredProjects" />
                <NavSecondary :items="data.navSecondary" class="mt-auto" />
            </SidebarContent>
            <SidebarFooter>
                <!-- @vue-expect-error -->
                <NavUser :user="navUser" />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
        <SidebarInset>
            <header
                class="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
                <div class="flex items-center gap-2 px-4">
                    <SidebarTrigger class="-ml-1" />
                    <!-- <Separator orientation="vertical" class="mr-2 h-4" />
                    <Breadcrumb>
                        <BreadcrumbList>
                            <BreadcrumbItem class="hidden md:block">
                                <BreadcrumbLink href="#">
                                    Analytics
                                </BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator class="hidden md:block" />
                            <BreadcrumbItem>
                                <BreadcrumbPage>Data Fetching</BreadcrumbPage>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb> -->
                </div>
            </header>
            <div class="flex flex-1 flex-col gap-4 p-4 pt-0">
                <slot></slot>
            </div>
        </SidebarInset>
    </SidebarProvider>
    <Toaster />
</template>
