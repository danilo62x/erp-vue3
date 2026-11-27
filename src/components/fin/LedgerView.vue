<template>
  <div class="space-y-4">
    <div class="flex items-center justify-end">
      <button
        type="button"
        class="focus-ring inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        @click="openCreate"
      >
        <IconBase name="plus" :size="16" /> {{ t('entryForm.newTitle') }}
      </button>
    </div>

    <FilterBar :lock-type="lockType" />

    <DataTable :columns="columns" :data="rows" :searchable="false" :page-size="10" />

    <p class="text-xs text-muted">
      {{ t('table.lastUpdated', { date: formatDate(new Date().toISOString(), locale) }) }}
    </p>

    <EntryFormModal :open="formOpen" :entry="editing" :lock-type="lockType" @close="formOpen = false" />
    <EntryDetailDrawer :entry="selected" @close="selected = null" @edit="onEditFromDrawer" />
  </div>
</template>

<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ColumnDef } from '@tanstack/vue-table'
import { CATEGORY_BY_ID } from '@/data/mock'
import { filterEntries, liveStatus, sortByDueDesc } from '@/data/query'
import { useFinStore } from '@/stores/fin'
import { useUiStore } from '@/stores/ui'
import { formatDate } from '@/lib/format'
import type { Entry, EntryType } from '@/data/types'
import DataTable from '@/components/ui/DataTable.vue'
import IconBase from '@/components/ui/IconBase.vue'
import FilterBar from './FilterBar.vue'
import AmountText from './AmountText.vue'
import StatusPill from './StatusPill.vue'
import DueDateBadge from './DueDateBadge.vue'
import EntryFormModal from './EntryFormModal.vue'
import EntryDetailDrawer from './EntryDetailDrawer.vue'

const props = defineProps<{
  /** AP = despesa, AR = receita, undefined = all (lançamentos) */
  lockType?: EntryType
}>()

const { t, locale } = useI18n()
const fin = useFinStore()
const ui = useUiStore()

const selected = ref<Entry | null>(null)
const editing = ref<Entry | null>(null)
const formOpen = ref(false)

const rows = computed(() => {
  const scoped = props.lockType ? fin.entries.filter((e) => e.type === props.lockType) : fin.entries
  return sortByDueDesc(filterEntries(scoped, fin.filters))
})

function partyName(id: string) {
  return fin.parties.find((p) => p.id === id)?.name ?? '—'
}

function openCreate() {
  editing.value = null
  formOpen.value = true
}

function onEditFromDrawer(e: Entry) {
  selected.value = null
  editing.value = e
  formOpen.value = true
}

const columns = computed<ColumnDef<Entry, any>[]>(() => [
  {
    accessorKey: 'description',
    header: t('table.description'),
    cell: (c) => {
      const e = c.row.original
      return h(
        'button',
        { type: 'button', class: 'text-left', onClick: () => (selected.value = e) },
        [
          h('span', { class: 'font-medium text-heading hover:text-brand-600' }, e.description),
          h('span', { class: 'block text-xs text-muted' }, CATEGORY_BY_ID[e.categoryId]?.name),
        ]
      )
    },
  },
  {
    accessorKey: 'partyId',
    header:
      props.lockType === 'receita'
        ? t('entryForm.cliente')
        : props.lockType === 'despesa'
          ? t('entryForm.fornecedor')
          : t('table.party'),
    cell: (c) => h('span', { class: 'text-body' }, partyName(c.row.original.partyId)),
  },
  {
    accessorKey: 'dueDate',
    header: t('table.dueDate'),
    cell: (c) =>
      h(DueDateBadge, { date: c.row.original.dueDate, paid: liveStatus(c.row.original) === 'pago' }),
    sortingFn: (a, b) => +new Date(a.original.dueDate) - +new Date(b.original.dueDate),
  },
  {
    accessorKey: 'status',
    header: t('table.status'),
    cell: (c) => h(StatusPill, { status: liveStatus(c.row.original) }),
  },
  {
    accessorKey: 'amount',
    header: t('table.amount'),
    cell: (c) => h(AmountText, { value: c.row.original.amount, type: c.row.original.type }),
  },
  {
    id: 'actions',
    header: '',
    enableSorting: false,
    cell: (c) => {
      const e = c.row.original
      const paid = liveStatus(e) === 'pago'
      const buttons = []
      if (!paid) {
        buttons.push(
          h(
            'button',
            {
              type: 'button',
              title: t('entryDetail.markPaid'),
              class:
                'flex h-8 w-8 items-center justify-center rounded-lg text-success-600 hover:bg-success-50 dark:hover:bg-success-500/10',
              onClick: () => {
                fin.markPaid(e.id)
                ui.notifySuccess(t('entryDetail.markedPaid'))
              },
            },
            h(IconBase, { name: 'check-circle', size: 16 })
          )
        )
      }
      buttons.push(
        h(
          'button',
          {
            type: 'button',
            title: t('common.edit'),
            class:
              'flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-gray-100 dark:hover:bg-gray-800',
            onClick: () => {
              editing.value = e
              formOpen.value = true
            },
          },
          h(IconBase, { name: 'edit', size: 16 })
        )
      )
      return h('div', { class: 'flex items-center justify-end gap-1' }, buttons)
    },
  },
])
</script>
