<template>
  <ApexChart type="donut" :series="series" :options="options" :height="height" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import ApexChart from '@/components/ui/ApexChart.vue'
import { formatCurrency } from '@/lib/format'
import type { CategorySlice } from '@/data/types'

const props = withDefaults(
  defineProps<{
    data: CategorySlice[]
    height?: number
  }>(),
  { height: 300 }
)

const { locale } = useI18n()

const PALETTE = ['#465fff', '#f04438', '#f79009', '#12b76a', '#0ba5ec', '#7592ff', '#fdb022', '#9cb9ff']

const series = computed(() => props.data.map((d) => Math.round(d.amount)))

const options = computed<ApexOptions>(() => ({
  chart: { type: 'donut' },
  labels: props.data.map((d) => d.name),
  colors: PALETTE,
  legend: { position: 'bottom' },
  stroke: { width: 0 },
  plotOptions: {
    pie: {
      donut: {
        size: '68%',
        labels: {
          show: true,
          total: {
            show: true,
            formatter: (w: any) =>
              formatCurrency(
                w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0),
                locale.value
              ),
          },
        },
      },
    },
  },
  dataLabels: { enabled: false },
  tooltip: { y: { formatter: (v: number) => formatCurrency(v, locale.value) } },
}))
</script>
