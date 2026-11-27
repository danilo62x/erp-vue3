<template>
  <div>
    <PageHeader
      :title="t('cashflow.title')"
      :subtitle="t('cashflow.subtitle')"
      :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('appNav.cashflow') }]"
    />

    <div class="surface-card mb-6 rounded-2xl border p-5 shadow-theme-sm">
      <h3 class="mb-4 text-base font-semibold text-heading">{{ t('cashflow.projection') }}</h3>
      <CashFlowChart :data="series" :height="340" />
    </div>

    <div class="surface-card overflow-hidden rounded-2xl border shadow-theme-sm">
      <div class="border-b border-themed px-5 py-4">
        <h3 class="text-base font-semibold text-heading">{{ t('cashflow.byPeriod') }}</h3>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-themed text-muted">
              <th class="px-5 py-3 font-medium">{{ t('cashflow.period') }}</th>
              <th class="px-5 py-3 text-right font-medium">{{ t('cashflow.inflow') }}</th>
              <th class="px-5 py-3 text-right font-medium">{{ t('cashflow.outflow') }}</th>
              <th class="px-5 py-3 text-right font-medium">{{ t('cashflow.net') }}</th>
              <th class="px-5 py-3 text-right font-medium">{{ t('cashflow.balance') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="p in series"
              :key="p.month"
              :class="`border-b border-themed last:border-0 ${isFuture(p.month) ? 'opacity-70' : ''}`"
            >
              <td class="px-5 py-3 font-medium text-heading">
                {{ formatMonth(p.month, locale) }}
                <span v-if="isFuture(p.month)" class="ml-2 text-xs text-muted">({{ t('cashflow.projected') }})</span>
              </td>
              <td class="px-5 py-3 text-right tabular-nums text-success-600 dark:text-success-500">{{ formatCurrency(p.inflow, locale) }}</td>
              <td class="px-5 py-3 text-right tabular-nums text-error-600 dark:text-error-500">{{ formatCurrency(p.outflow, locale) }}</td>
              <td :class="`px-5 py-3 text-right font-medium tabular-nums ${p.inflow - p.outflow >= 0 ? 'text-success-600' : 'text-error-600'}`">{{ formatNet(p.inflow - p.outflow, locale) }}</td>
              <td class="px-5 py-3 text-right font-semibold tabular-nums text-heading">{{ formatCurrency(p.balance, locale) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useFinStore } from '@/stores/fin'
import { cashFlowSeries } from '@/data/query'
import { formatCurrency, formatMonth, formatNet } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import CashFlowChart from '@/components/fin/CashFlowChart.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('appNav.cashflow')))
const fin = useFinStore()

const series = computed(() => cashFlowSeries(fin.entries, fin.accounts, 5, 3))
const now = Date.now()

function isFuture(month: string) {
  return new Date(month).getTime() > now
}
</script>
