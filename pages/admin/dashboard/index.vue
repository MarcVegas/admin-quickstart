<script setup lang="ts">
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, FileText, Images, Shield } from 'lucide-vue-next'

definePageMeta({
  layout: 'dashboard-default',
  middleware: ['auth']
})

const stats = ref([
  {
    title: 'Total Users',
    value: '0',
    description: 'Manage user accounts',
    icon: Users,
    link: '/admin/dashboard/users'
  },
  {
    title: 'Blog Posts',
    value: '0',
    description: 'Create and publish content',
    icon: FileText,
    link: '/admin/dashboard/cms/v2/blog'
  },
  {
    title: 'Assets',
    value: '0',
    description: 'Manage media files',
    icon: Images,
    link: '/admin/dashboard/asset-library'
  },
  {
    title: 'User Levels',
    value: '0',
    description: 'Configure permissions',
    icon: Shield,
    link: '/admin/dashboard/user-levels'
  }
])
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-3xl font-bold tracking-tight">Dashboard</h1>
      <p class="text-muted-foreground">
        Welcome to Admin QuickStart - Production-ready Nuxt 3 admin dashboard
      </p>
    </div>

    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card v-for="stat in stats" :key="stat.title" class="cursor-pointer hover:bg-accent transition-colors">
        <NuxtLink :to="stat.link" class="block">
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">
              {{ stat.title }}
            </CardTitle>
            <component :is="stat.icon" class="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ stat.value }}</div>
            <p class="text-xs text-muted-foreground">
              {{ stat.description }}
            </p>
          </CardContent>
        </NuxtLink>
      </Card>
    </div>

    <div class="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Getting Started</CardTitle>
          <CardDescription>Quick links to help you get started</CardDescription>
        </CardHeader>
        <CardContent class="space-y-2">
          <div class="space-y-2">
            <NuxtLink to="/admin/dashboard/users" class="block text-sm text-primary hover:underline">
              → Create your first user
            </NuxtLink>
            <NuxtLink to="/admin/dashboard/cms/v2/blog" class="block text-sm text-primary hover:underline">
              → Write a blog post
            </NuxtLink>
            <NuxtLink to="/admin/dashboard/asset-library" class="block text-sm text-primary hover:underline">
              → Upload media files
            </NuxtLink>
            <NuxtLink to="/admin/dashboard/user-levels" class="block text-sm text-primary hover:underline">
              → Configure user permissions
            </NuxtLink>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Features</CardTitle>
          <CardDescription>What's included in this template</CardDescription>
        </CardHeader>
        <CardContent>
          <ul class="space-y-2 text-sm">
            <li class="flex items-start">
              <span class="mr-2">🔐</span>
              <span>Complete RBAC system with Supabase authentication</span>
            </li>
            <li class="flex items-start">
              <span class="mr-2">📝</span>
              <span>Full CMS with blog and page block management</span>
            </li>
            <li class="flex items-start">
              <span class="mr-2">🖼️</span>
              <span>Asset Library with collections and file management</span>
            </li>
            <li class="flex items-start">
              <span class="mr-2">🎨</span>
              <span>42+ Shadcn-vue UI components ready to use</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
