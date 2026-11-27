<template>
  <Badge :color="cfg.color" :icon="cfg.icon">
    {{ t(`status.${status}`) }}
  </Badge>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { EntryStatus } from '@/data/types'

const props = defineProps<{ status: EntryStatus }>()

const { t } = useI18n()

const MAP: Record<EntryStatus, { color: 'success' | 'warning' | 'error'; icon: string }> = {
  pago: { color: 'success', icon: 'check' },
  pendente: { color: 'warning', icon: 'clock' },
  vencido: { color: 'error', icon: 'alert-triangle' },
}

const cfg = computed(() => MAP[props.status])
</script>
