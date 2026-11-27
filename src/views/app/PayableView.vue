<template>
  <div>
    <PageHeader
      :title="t('payable.title')"
      :subtitle="t('payable.subtitle')"
      :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('appNav.payable') }]"
    />
    <div class="mb-6 grid gap-4 sm:grid-cols-3">
      <KpiCard :title="t('payable.open')" :value="formatCurrency(openTotal(ap), locale)" icon="arrow-up-right" accent="warning" />
      <KpiCard :title="t('payable.overdue')" :value="formatCurrency(overdueTotal(ap), locale)" icon="alert-triangle" accent="error" />
      <KpiCard :title="t('payable.total')" :value="formatCurrency(total, locale)" icon="clipboard-list" accent="brand" />
    </div>
    <LedgerView lock-type="despesa" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useFinStore } from '@/stores/fin'
import { openTotal, overdueTotal, payable } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import KpiCard from '@/components/fin/KpiCard.vue'
import LedgerView from '@/components/fin/LedgerView.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('appNav.payable')))
const fin = useFinStore()
const ap = computed(() => payable(fin.entries))
const total = computed(() => ap.value.reduce((s, e) => s + e.amount, 0))
</script>
