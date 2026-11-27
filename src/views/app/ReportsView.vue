<template>
  <div>
    <PageHeader
      :title="t('reports.title')"
      :subtitle="t('reports.subtitle')"
      :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('appNav.reports') }]"
    >
      <template #action>
        <select
          v-model.number="period"
          class="focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
        >
          <option v-for="p in PERIODS" :key="p" :value="p">{{ t(`reports.periods.${p}`) }}</option>
        </select>
      </template>
    </PageHeader>

    <div class="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard :title="t('reports.revenueLiquid')" :value="formatCurrency(dre.receitaLiquida, locale)" icon="arrow-down-left" accent="success" />
      <KpiCard :title="t('reports.grossProfit')" :value="formatCurrency(dre.lucroBruto, locale)" icon="trending-up" accent="brand" />
      <KpiCard :title="t('reports.netResult')" :value="formatNet(dre.resultadoLiquido, locale)" icon="scale" :accent="dre.resultadoLiquido >= 0 ? 'success' : 'error'" />
      <KpiCard :title="t('reports.netMargin')" :value="formatPercent(dre.margemLiquida, locale)" icon="percent" accent="info" />
    </div>

    <div class="grid gap-6 lg:grid-cols-5">
      <div class="surface-card rounded-2xl border p-6 shadow-theme-sm lg:col-span-3">
        <h3 class="mb-2 text-base font-semibold text-heading">{{ t('reports.dreTitle') }}</h3>
        <p class="mb-4 text-xs text-muted">{{ t('reports.competence') }}</p>
        <DreRow :label="t('reports.lines.receitaBruta')" :value="dre.receitaBruta" type="receita" />
        <DreRow :label="t('reports.lines.deducoes')" :value="dre.deducoes" type="despesa" indent />
        <DreRow :label="t('reports.lines.receitaLiquida')" :value="dre.receitaLiquida" type="subtotal" />
        <DreRow :label="t('reports.lines.custos')" :value="dre.custos" type="despesa" indent />
        <DreRow :label="t('reports.lines.lucroBruto')" :value="dre.lucroBruto" type="subtotal" />
        <DreRow :label="t('reports.lines.despesasOperacionais')" :value="dre.despesasOperacionais" type="despesa" indent />
        <DreRow :label="t('reports.lines.resultadoOperacional')" :value="dre.resultadoOperacional" type="subtotal" />
        <DreRow :label="t('reports.lines.receitasFinanceiras')" :value="dre.receitasFinanceiras" type="receita" indent />
        <DreRow :label="t('reports.lines.despesasFinanceiras')" :value="dre.despesasFinanceiras" type="despesa" indent />
        <DreRow :label="t('reports.lines.resultadoLiquido')" :value="dre.resultadoLiquido" type="total" />
      </div>

      <div class="surface-card overflow-hidden rounded-2xl border shadow-theme-sm lg:col-span-2">
        <div class="border-b border-themed px-5 py-4">
          <h3 class="text-base font-semibold text-heading">{{ t('reports.byCostCenter') }}</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="border-b border-themed text-muted">
                <th class="px-5 py-3 font-medium">{{ t('entryForm.costCenter') }}</th>
                <th class="px-5 py-3 text-right font-medium">{{ t('cashflow.net') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in cc" :key="row.costCenter" class="border-b border-themed last:border-0">
                <td class="px-5 py-3 text-body">{{ t(`costCenter.${row.costCenter}`) }}</td>
                <td :class="`px-5 py-3 text-right font-medium tabular-nums ${row.net >= 0 ? 'text-success-600' : 'text-error-600'}`">
                  {{ formatNet(row.net, locale) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useFinStore } from '@/stores/fin'
import { dreSummary, resultByCostCenter } from '@/data/query'
import { formatCurrency, formatNet, formatPercent } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import KpiCard from '@/components/fin/KpiCard.vue'

const PERIODS = [0, 2, 5] as const

const { t, locale } = useI18n()
usePageTitle(computed(() => t('appNav.reports')))
const fin = useFinStore()

const period = ref<(typeof PERIODS)[number]>(0)

const dre = computed(() => dreSummary(fin.entries, period.value))
const cc = computed(() =>
  resultByCostCenter(
    fin.entries.filter((e) => {
      const d = new Date(e.dueDate)
      const cutoff = new Date()
      cutoff.setMonth(cutoff.getMonth() - period.value)
      cutoff.setDate(1)
      return d.getTime() >= cutoff.getTime()
    })
  )
)

type LineType = 'receita' | 'despesa' | 'subtotal' | 'total'

const DreRow = (props: { label: string; value: number; type?: LineType; indent?: boolean }) => {
  const type = props.type ?? 'subtotal'
  const isResult = type === 'subtotal' || type === 'total'
  const color =
    type === 'receita'
      ? 'text-success-600 dark:text-success-500'
      : type === 'despesa'
        ? 'text-error-600 dark:text-error-500'
        : props.value >= 0
          ? 'text-heading'
          : 'text-error-600 dark:text-error-500'
  const display =
    type === 'despesa'
      ? `(${formatCurrency(props.value, locale.value)})`
      : type === 'subtotal' || type === 'total'
        ? formatNet(props.value, locale.value)
        : formatCurrency(props.value, locale.value)
  return h(
    'div',
    {
      class: `flex items-center justify-between py-2.5 ${
        type === 'total'
          ? 'border-t-2 border-themed text-base font-bold'
          : isResult
            ? 'border-t border-themed font-semibold'
            : ''
      }`,
    },
    [
      h('span', { class: `${props.indent ? 'pl-4' : ''} text-body` }, props.label),
      h('span', { class: `tabular-nums ${color}` }, display),
    ]
  )
}
</script>
