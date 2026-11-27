<template>
  <ApexChart type="area" :series="series" :options="options" :height="height" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import ApexChart from '@/components/ui/ApexChart.vue'
import { formatCompactCurrency, formatCurrency, formatMonth } from '@/lib/format'
import type { CashFlowPoint } from '@/data/types'

const props = withDefaults(
  defineProps<{
    data: CashFlowPoint[]
    height?: number
  }>(),
  { height: 300 }
)

const { t, locale } = useI18n()

const series = computed<ApexOptions['series']>(() => [
  { name: t('cashflow.inflow'), data: props.data.map((d) => Math.round(d.inflow)) },
  { name: t('cashflow.outflow'), data: props.data.map((d) => Math.round(d.outflow)) },
  { name: t('cashflow.balance'), data: props.data.map((d) => Math.round(d.balance)) },
])

const options = computed<ApexOptions>(() => ({
  chart: { type: 'area', stacked: false },
  colors: ['#12b76a', '#f04438', '#465fff'],
  fill: {
    type: 'gradient',
    gradient: { opacityFrom: 0.35, opacityTo: 0.02, shadeIntensity: 1, stops: [0, 90] },
  },
  stroke: { curve: 'smooth', width: [2, 2, 3] },
  xaxis: { categories: props.data.map((d) => formatMonth(d.month, locale.value)) },
  yaxis: { labels: { formatter: (v: number) => formatCompactCurrency(v, locale.value) } },
  tooltip: { y: { formatter: (v: number) => formatCurrency(v, locale.value) } },
  legend: { position: 'top', horizontalAlign: 'right' },
}))
</script>
