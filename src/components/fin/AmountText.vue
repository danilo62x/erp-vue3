<template>
  <span :class="`font-semibold tabular-nums ${color} ${extraClass}`">{{ text }}</span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { amountColor, formatCurrency, formatSigned } from '@/lib/format'
import type { EntryType } from '@/data/types'

const props = withDefaults(
  defineProps<{
    value: number
    type: EntryType
    /** render with +/- sign and green/red color (receita/despesa) */
    signed?: boolean
    extraClass?: string
  }>(),
  { signed: true, extraClass: '' }
)

const { locale } = useI18n()

const color = computed(() => (props.signed ? amountColor(props.type) : 'text-heading'))
const text = computed(() =>
  props.signed
    ? formatSigned(props.value, props.type, locale.value)
    : formatCurrency(Math.abs(props.value), locale.value)
)
</script>
