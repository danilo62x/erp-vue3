<template>
  <button
    type="button"
    class="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-gray-50 dark:hover:bg-white/5"
    @click="emit('click', entry)"
  >
    <span
      :class="`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
        isReceita
          ? 'bg-success-50 text-success-600 dark:bg-success-500/15'
          : 'bg-error-50 text-error-600 dark:bg-error-500/15'
      }`"
    >
      <IconBase :name="isReceita ? 'arrow-down-left' : 'arrow-up-right'" :size="18" :stroke-width="2.2" />
    </span>
    <div class="min-w-0 flex-1">
      <p class="truncate text-sm font-medium text-heading">{{ entry.description }}</p>
      <p class="truncate text-xs text-muted">
        {{ party?.name ?? t(`category.${cat?.group}`) }} · {{ cat?.name }}
      </p>
    </div>
    <div class="flex flex-col items-end gap-1">
      <AmountText :value="entry.amount" :type="entry.type" />
      <StatusPill v-if="showStatus" :status="status" />
    </div>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { CATEGORY_BY_ID } from '@/data/mock'
import { liveStatus } from '@/data/query'
import type { Entry, Party } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'
import AmountText from './AmountText.vue'
import StatusPill from './StatusPill.vue'

const props = withDefaults(
  defineProps<{
    entry: Entry
    party?: Party
    showStatus?: boolean
  }>(),
  { showStatus: true }
)

const emit = defineEmits<{ click: [entry: Entry] }>()

const { t } = useI18n()

const cat = computed(() => CATEGORY_BY_ID[props.entry.categoryId])
const isReceita = computed(() => props.entry.type === 'receita')
const status = computed(() => liveStatus(props.entry))
</script>
