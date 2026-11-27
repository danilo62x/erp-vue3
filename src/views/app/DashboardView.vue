<template>
  <div>
    <PageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.subtitle')">
      <template #action>
        <button
          type="button"
          class="focus-ring inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="openCreate"
        >
          + {{ t('entryForm.newTitle') }}
        </button>
      </template>
    </PageHeader>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard :title="t('dashboard.totalBalance')" :value="formatCurrency(m.totalBalance, locale)" icon="wallet" accent="brand" :hint="t('dashboard.acrossAccounts', { n: fin.accounts.length })" />
      <KpiCard :title="t('dashboard.receivable')" :value="formatCurrency(m.receivableOpen, locale)" icon="arrow-down-left" accent="success" :hint="t('dashboard.openReceivable')" />
      <KpiCard :title="t('dashboard.payable')" :value="formatCurrency(m.payableOpen, locale)" icon="arrow-up-right" accent="warning" :hint="t('dashboard.openPayable')" />
      <KpiCard :title="t('dashboard.overdue')" :value="formatCurrency(m.overdue, locale)" icon="alert-triangle" accent="error" :hint="t('dashboard.needsAttention')" />
    </div>

    <div class="mt-6 grid gap-6 lg:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 shadow-theme-sm lg:col-span-2">
        <div class="mb-4 flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.cashflowTitle') }}</h3>
          <span :class="`text-sm font-semibold ${m.monthResult >= 0 ? 'text-success-600' : 'text-error-600'}`">
            {{ t('dashboard.monthResult') }}: {{ formatCurrency(m.monthResult, locale) }}
          </span>
        </div>
        <CashFlowChart :data="cashflow" />
      </div>

      <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
        <h3 class="mb-4 text-base font-semibold text-heading">{{ t('dashboard.expensesByCategory') }}</h3>
        <CategoryDonut v-if="byCat.length > 0" :data="byCat" :height="320" />
        <EmptyState v-else icon="pie-chart" :title="t('common.noResults')" />
      </div>
    </div>

    <div class="mt-6 grid gap-6 lg:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 shadow-theme-sm lg:col-span-2">
        <h3 class="mb-4 text-base font-semibold text-heading">{{ t('dashboard.revenueVsExpense') }}</h3>
        <ApexChart type="bar" :series="revExpSeries" :options="revExpOptions" :height="300" />
      </div>

      <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
        <h3 class="mb-3 text-base font-semibold text-heading">{{ t('dashboard.dueSoon') }}</h3>
        <div v-if="due.length > 0" class="space-y-1">
          <EntryRow v-for="e in due" :key="e.id" :entry="e" :party="partyOf(e)" @click="selected = $event" />
        </div>
        <EmptyState v-else icon="check-circle" :title="t('dashboard.allClear')" />
      </div>
    </div>

    <div class="mt-6 surface-card rounded-2xl border p-5 shadow-theme-sm">
      <h3 class="mb-3 text-base font-semibold text-heading">{{ t('dashboard.recentEntries') }}</h3>
      <div class="grid gap-1 sm:grid-cols-2">
        <EntryRow v-for="e in recent" :key="e.id" :entry="e" :party="partyOf(e)" @click="selected = $event" />
      </div>
    </div>

    <EntryDetailDrawer :entry="selected" @close="selected = null" @edit="onEditFromDrawer" />
    <EntryFormModal :open="formOpen" :entry="editing" @close="formOpen = false" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useFinStore } from '@/stores/fin'
import {
  cashFlowSeries,
  dueSoon,
  expensesByCategory,
  metrics,
  revenueVsExpense,
  sortByDueDesc,
} from '@/data/query'
import { formatCompactCurrency, formatCurrency } from '@/lib/format'
import type { ApexOptions } from 'apexcharts'
import type { Entry } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import KpiCard from '@/components/fin/KpiCard.vue'
import CashFlowChart from '@/components/fin/CashFlowChart.vue'
import CategoryDonut from '@/components/fin/CategoryDonut.vue'
import EntryRow from '@/components/fin/EntryRow.vue'
import EntryDetailDrawer from '@/components/fin/EntryDetailDrawer.vue'
import EntryFormModal from '@/components/fin/EntryFormModal.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('appNav.dashboard')))
const fin = useFinStore()

const selected = ref<Entry | null>(null)
const editing = ref<Entry | null>(null)
const formOpen = ref(false)

const m = computed(() => metrics(fin.entries, fin.accounts))
const cashflow = computed(() => cashFlowSeries(fin.entries, fin.accounts))
const revExp = computed(() => revenueVsExpense(fin.entries))
const byCat = computed(() => expensesByCategory(fin.entries))
const due = computed(() => dueSoon(fin.entries, 30).slice(0, 5))
const recent = computed(() => sortByDueDesc(fin.entries).slice(0, 5))

function partyOf(e: Entry) {
  return fin.parties.find((p) => p.id === e.partyId)
}

const revExpOptions = computed<ApexOptions>(() => ({
  chart: { type: 'bar', stacked: false },
  colors: ['#12b76a', '#f04438'],
  plotOptions: { bar: { columnWidth: '55%', borderRadius: 4 } },
  xaxis: {
    categories: revExp.value.map((p) =>
      new Intl.DateTimeFormat(locale.value, { month: 'short' }).format(new Date(p.month))
    ),
  },
  yaxis: { labels: { formatter: (v: number) => formatCompactCurrency(v, locale.value) } },
  tooltip: { y: { formatter: (v: number) => formatCurrency(v, locale.value) } },
  legend: { position: 'top', horizontalAlign: 'right' },
}))

const revExpSeries = computed<ApexOptions['series']>(() => [
  { name: t('entryType.receita'), data: revExp.value.map((p) => Math.round(p.receita)) },
  { name: t('entryType.despesa'), data: revExp.value.map((p) => Math.round(p.despesa)) },
])

function openCreate() {
  editing.value = null
  formOpen.value = true
}

function onEditFromDrawer(e: Entry) {
  selected.value = null
  editing.value = e
  formOpen.value = true
}
</script>
