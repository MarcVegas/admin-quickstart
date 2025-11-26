<script setup lang="ts">
import ProfileForm from '~/components/dashboard/settings/ProfileForm.vue';
import SettingLayout from '~/layouts/SettingLayout.vue';

definePageMeta({
    layout: 'dashboard-default'
})
</script>

<template>
    <SettingLayout>
        <ProfileForm/>
    </SettingLayout>
</template>