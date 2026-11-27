<template>
  <div>
    <PageHeader
      :title="t('receivable.title')"
      :subtitle="t('receivable.subtitle')"
      :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('appNav.receivable') }]"
    />
    <div class="mb-6 grid gap-4 sm:grid-cols-3">
      <KpiCard :title="t('receivable.open')" :value="formatCurrency(openTotal(ar), locale)" icon="arrow-down-left" accent="success" />
      <KpiCard :title="t('receivable.overdue')" :value="formatCurrency(overdueTotal(ar), locale)" icon="alert-triangle" accent="error" />
      <KpiCard :title="t('receivable.total')" :value="formatCurrency(total, locale)" icon="clipboard-list" accent="brand" />
    </div>
    <LedgerView lock-type="receita" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useFinStore } from '@/stores/fin'
import { openTotal, overdueTotal, receivable } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import KpiCard from '@/components/fin/KpiCard.vue'
import LedgerView from '@/components/fin/LedgerView.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('appNav.receivable')))
const fin = useFinStore()
const ar = computed(() => receivable(fin.entries))
const total = computed(() => ar.value.reduce((s, e) => s + e.amount, 0))
</script>
