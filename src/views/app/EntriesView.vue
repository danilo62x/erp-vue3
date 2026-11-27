<template>
  <div>
    <PageHeader
      :title="t('entries.title')"
      :subtitle="t('entries.subtitle')"
      :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('appNav.entries') }]"
    />
    <LedgerView />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import PageHeader from '@/components/app/PageHeader.vue'
import LedgerView from '@/components/fin/LedgerView.vue'

const { t } = useI18n()
usePageTitle(computed(() => t('appNav.entries')))
</script>
