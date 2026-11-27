import { defineStore } from 'pinia'
import { ref } from 'vue'
import { BANK_ACCOUNTS, CATEGORIES, ENTRIES, INVOICES, PARTIES } from '@/data/mock'
import { EMPTY_ENTRY_FILTERS, liveStatus, type EntryFilters } from '@/data/query'
import type { BankAccount, Category, Entry, Invoice, Party } from '@/data/types'

/** Shape used by the create/edit form. */
export interface EntryDraft {
  description: string
  type: Entry['type']
  categoryId: string
  amount: number
  dueDate: string
  accountId: string
  costCenter: Entry['costCenter']
  partyId: string
  invoiceNumber?: string
}

let seq = 0
const nextId = () => `ent-new-${Date.now()}-${++seq}`

export const useFinStore = defineStore(
  'er-fin',
  () => {
    const entries = ref<Entry[]>(ENTRIES)
    const accounts = ref<BankAccount[]>(BANK_ACCOUNTS)
    const parties = ref<Party[]>(PARTIES)
    const invoices = ref<Invoice[]>(INVOICES)
    const categories = ref<Category[]>(CATEGORIES)
    /** persisted filter state for the entries / AP / AR tables */
    const filters = ref<EntryFilters>({ ...EMPTY_ENTRY_FILTERS })

    function addEntry(draft: EntryDraft): Entry {
      const due = new Date(draft.dueDate)
      const status = due.getTime() < Date.now() ? 'vencido' : 'pendente'
      const entry: Entry = {
        id: nextId(),
        description: draft.description,
        type: draft.type,
        categoryId: draft.categoryId,
        amount: Math.abs(draft.amount),
        dueDate: due.toISOString(),
        paidDate: null,
        status,
        accountId: draft.accountId,
        costCenter: draft.costCenter,
        partyId: draft.partyId,
        invoiceNumber: draft.invoiceNumber || undefined,
        reconciled: false,
      }
      entries.value = [entry, ...entries.value]
      return entry
    }

    function updateEntry(id: string, patch: Partial<Entry>) {
      entries.value = entries.value.map((e) =>
        e.id === id
          ? { ...e, ...patch, amount: patch.amount != null ? Math.abs(patch.amount) : e.amount }
          : e
      )
    }

    function removeEntry(id: string) {
      entries.value = entries.value.filter((e) => e.id !== id)
    }

    function markPaid(id: string) {
      const entry = entries.value.find((e) => e.id === id)
      if (!entry || liveStatus(entry) === 'pago') return
      const delta = entry.type === 'receita' ? entry.amount : -entry.amount
      entries.value = entries.value.map((e) =>
        e.id === id ? { ...e, status: 'pago', paidDate: new Date().toISOString() } : e
      )
      accounts.value = accounts.value.map((a) =>
        a.id === entry.accountId ? { ...a, balance: a.balance + delta } : a
      )
    }

    function toggleReconciled(id: string) {
      entries.value = entries.value.map((e) => (e.id === id ? { ...e, reconciled: !e.reconciled } : e))
    }

    function setFilters(patch: Partial<EntryFilters>) {
      filters.value = { ...filters.value, ...patch }
    }

    function resetFilters() {
      filters.value = { ...EMPTY_ENTRY_FILTERS }
    }

    function reset() {
      entries.value = ENTRIES
      accounts.value = BANK_ACCOUNTS
      parties.value = PARTIES
      invoices.value = INVOICES
      categories.value = CATEGORIES
      filters.value = { ...EMPTY_ENTRY_FILTERS }
    }

    return {
      entries,
      accounts,
      parties,
      invoices,
      categories,
      filters,
      addEntry,
      updateEntry,
      removeEntry,
      markPaid,
      toggleReconciled,
      setFilters,
      resetFilters,
      reset,
    }
  },
  {
    persist: {
      key: 'er-fin',
      pick: ['entries', 'accounts', 'parties', 'invoices', 'filters'],
    },
  }
)
