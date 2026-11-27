<template>
  <span :class="`inline-flex items-center gap-1.5 text-sm tabular-nums ${color}`">
    <IconBase name="calendar" :size="14" />
    {{ formatDate(date, locale) }}
    <span v-if="overdue" class="text-xs font-medium">({{ t('due.overdueBy', { days: Math.abs(days) }) }})</span>
    <span v-else-if="soon" class="text-xs font-medium">({{ t('due.inDays', { days }) }})</span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { daysUntil, formatDate } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'

const props = withDefaults(
  defineProps<{
    /** ISO due date */
    date: string
    /** when already settled, render plain (no overdue highlight) */
    paid?: boolean
  }>(),
  { paid: false }
)

const { t, locale } = useI18n()

const days = computed(() => daysUntil(props.date))
const overdue = computed(() => !props.paid && days.value < 0)
const soon = computed(() => !props.paid && days.value >= 0 && days.value <= 7)

const color = computed(() =>
  overdue.value
    ? 'text-error-600 dark:text-error-500'
    : soon.value
      ? 'text-warning-600 dark:text-warning-500'
      : 'text-body'
)
</script>
