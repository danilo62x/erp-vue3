<template>
  <div>
    <PageHeader
      :title="t('invoices.title')"
      :subtitle="t('invoices.subtitle')"
      :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('appNav.invoices') }]"
    />

    <div class="surface-card mb-4 flex flex-wrap items-center gap-2 rounded-xl border p-3">
      <div class="relative min-w-[180px] flex-1">
        <span class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
          <IconBase name="search" :size="16" />
        </span>
        <input
          v-model="filters.query"
          :placeholder="t('invoices.searchPh')"
          class="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent py-2 pr-3 pl-9 text-sm text-body"
        />
      </div>
      <select v-model="filters.type" :class="selectClass">
        <option value="">{{ t('invoices.allTypes') }}</option>
        <option value="saida">{{ t('invoices.types.saida') }}</option>
        <option value="entrada">{{ t('invoices.types.entrada') }}</option>
      </select>
      <select v-model="filters.status" :class="selectClass">
        <option value="">{{ t('filters.allStatus') }}</option>
        <option value="autorizada">{{ t('invoices.statuses.autorizada') }}</option>
        <option value="pendente">{{ t('invoices.statuses.pendente') }}</option>
        <option value="cancelada">{{ t('invoices.statuses.cancelada') }}</option>
      </select>
    </div>

    <DataTable :columns="columns" :data="rows" :searchable="false" :page-size="10" />
  </div>
</template>

<script setup lang="ts">
import { computed, h, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { useFinStore } from '@/stores/fin'
import { filterInvoices, type InvoiceFilters } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import type { Invoice } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import Badge from '@/components/ui/Badge.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('appNav.invoices')))
const fin = useFinStore()

const STATUS_COLOR: Record<Invoice['status'], 'success' | 'warning' | 'error'> = {
  autorizada: 'success',
  pendente: 'warning',
  cancelada: 'error',
}

const selectClass = 'focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body'

const filters = reactive<InvoiceFilters>({ query: '', type: '', status: '' })
const rows = computed(() => filterInvoices(fin.invoices, filters))

function partyName(id: string) {
  return fin.parties.find((p) => p.id === id)?.name ?? '—'
}

const columns = computed<ColumnDef<Invoice, any>[]>(() => [
  {
    accessorKey: 'number',
    header: t('invoices.number'),
    cell: (c) =>
      h('span', { class: 'inline-flex items-center gap-2 font-medium text-heading' }, [
        h(IconBase, { name: 'receipt', size: 16, class: 'text-brand-500' }),
        c.row.original.number,
      ]),
  },
  {
    accessorKey: 'type',
    header: t('invoices.type'),
    cell: (c) =>
      h(
        Badge,
        { color: c.row.original.type === 'saida' ? 'brand' : 'gray' },
        () => t(`invoices.types.${c.row.original.type}`)
      ),
  },
  {
    accessorKey: 'partyId',
    header: t('table.party'),
    cell: (c) => h('span', { class: 'text-body' }, partyName(c.row.original.partyId)),
  },
  {
    accessorKey: 'issueDate',
    header: t('invoices.issueDate'),
    cell: (c) => h('span', { class: 'tabular-nums text-body' }, formatDate(c.row.original.issueDate, locale.value)),
  },
  {
    accessorKey: 'tax',
    header: t('invoices.tax'),
    cell: (c) => h('span', { class: 'tabular-nums text-muted' }, formatCurrency(c.row.original.tax, locale.value)),
  },
  {
    accessorKey: 'amount',
    header: t('invoices.amount'),
    cell: (c) =>
      h('span', { class: 'font-semibold tabular-nums text-heading' }, formatCurrency(c.row.original.amount, locale.value)),
  },
  {
    accessorKey: 'status',
    header: t('table.status'),
    cell: (c) =>
      h(Badge, { color: STATUS_COLOR[c.row.original.status] }, () => t(`invoices.statuses.${c.row.original.status}`)),
  },
])
</script>
