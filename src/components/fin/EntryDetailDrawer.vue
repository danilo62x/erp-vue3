<template>
  <Drawer :open="Boolean(entry)" :title="t('entryDetail.title')" @close="emit('close')">
    <div v-if="entry" class="space-y-5">
      <div class="text-center">
        <AmountText :value="entry.amount" :type="entry.type" extra-class="text-2xl" />
        <p class="mt-1 text-sm text-muted">{{ entry.description }}</p>
        <div class="mt-3 flex justify-center">
          <StatusPill :status="status" />
        </div>
      </div>

      <div class="surface-card rounded-xl border p-4">
        <Field :label="t('entryForm.type')">{{ t(`entryType.${entry.type}`) }}</Field>
        <Field :label="t('entryForm.category')">{{ cat?.name }}</Field>
        <Field :label="t('entryForm.dueDate')">
          <DueDateBadge :date="entry.dueDate" :paid="status === 'pago'" />
        </Field>
        <Field v-if="entry.paidDate" :label="t('entryDetail.paidOn')">{{ formatDate(entry.paidDate, locale) }}</Field>
        <Field :label="t('entryForm.account')">{{ account?.name }}</Field>
        <Field :label="t('entryForm.costCenter')">{{ t(`costCenter.${entry.costCenter}`) }}</Field>
        <Field :label="entry.type === 'receita' ? t('entryForm.cliente') : t('entryForm.fornecedor')">
          {{ party?.name }}
        </Field>
        <Field v-if="entry.invoiceNumber" :label="t('entryForm.invoice')">{{ entry.invoiceNumber }}</Field>
        <Field :label="t('entryDetail.reconciled')">
          {{ entry.reconciled ? t('common.yes') : t('common.no') }}
        </Field>
      </div>

      <div class="flex flex-col gap-2">
        <button
          v-if="status !== 'pago'"
          type="button"
          class="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-success-500 text-sm font-medium text-white transition hover:bg-success-600"
          @click="onMarkPaid"
        >
          <IconBase name="check-circle" :size="18" /> {{ t('entryDetail.markPaid') }}
        </button>
        <button
          type="button"
          class="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="fin.toggleReconciled(entry.id)"
        >
          <IconBase name="list-checks" :size="18" /> {{ t('entryDetail.toggleReconcile') }}
        </button>
        <button
          type="button"
          class="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="emit('edit', entry)"
        >
          <IconBase name="edit" :size="18" /> {{ t('common.edit') }}
        </button>
      </div>
    </div>
  </Drawer>
</template>

<script setup lang="ts">
import { computed, h, type VNode } from 'vue'
import { useI18n } from 'vue-i18n'
import { CATEGORY_BY_ID } from '@/data/mock'
import { liveStatus } from '@/data/query'
import { useFinStore } from '@/stores/fin'
import { useUiStore } from '@/stores/ui'
import { formatDate } from '@/lib/format'
import type { Entry } from '@/data/types'
import Drawer from '@/components/ui/Drawer.vue'
import IconBase from '@/components/ui/IconBase.vue'
import AmountText from './AmountText.vue'
import StatusPill from './StatusPill.vue'
import DueDateBadge from './DueDateBadge.vue'

const props = defineProps<{ entry: Entry | null }>()
const emit = defineEmits<{ close: []; edit: [entry: Entry] }>()

const { t, locale } = useI18n()
const fin = useFinStore()
const ui = useUiStore()

const status = computed(() => (props.entry ? liveStatus(props.entry) : 'pendente'))
const cat = computed(() => (props.entry ? CATEGORY_BY_ID[props.entry.categoryId] : undefined))
const account = computed(() => fin.accounts.find((a) => a.id === props.entry?.accountId))
const party = computed(() => fin.parties.find((p) => p.id === props.entry?.partyId))

function onMarkPaid() {
  if (!props.entry) return
  fin.markPaid(props.entry.id)
  ui.notifySuccess(t('entryDetail.markedPaid'))
  emit('close')
}

const Field = (props: { label: string }, { slots }: { slots: { default?: () => VNode[] } }) =>
  h('div', { class: 'flex items-center justify-between gap-4 border-b border-themed py-3 last:border-0' }, [
    h('span', { class: 'text-sm text-muted' }, props.label),
    h('span', { class: 'text-right text-sm font-medium text-heading' }, slots.default?.()),
  ])
</script>
