<template>
  <div class="surface-card flex flex-wrap items-center gap-2 rounded-xl border p-3">
    <div class="relative min-w-[180px] flex-1">
      <span class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
        <IconBase name="search" :size="16" />
      </span>
      <input
        :value="fin.filters.query"
        :placeholder="t('filters.search')"
        class="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent py-2 pr-3 pl-9 text-sm text-body"
        @input="update({ query: ($event.target as HTMLInputElement).value })"
      />
    </div>

    <select
      :class="selectClass"
      :value="fin.filters.period"
      @change="update({ period: ($event.target as HTMLSelectElement).value as PeriodFilter })"
    >
      <option v-for="p in PERIODS" :key="p" :value="p">{{ t(`filters.period.${p}`) }}</option>
    </select>

    <select
      :class="selectClass"
      :value="fin.filters.status"
      @change="update({ status: ($event.target as HTMLSelectElement).value as EntryStatus | '' })"
    >
      <option value="">{{ t('filters.allStatus') }}</option>
      <option v-for="s in STATUSES" :key="s" :value="s">{{ t(`status.${s}`) }}</option>
    </select>

    <select
      :class="selectClass"
      :value="fin.filters.categoryId"
      @change="update({ categoryId: ($event.target as HTMLSelectElement).value })"
    >
      <option value="">{{ t('filters.allCategories') }}</option>
      <option v-for="c in catList" :key="c.id" :value="c.id">{{ c.name }}</option>
    </select>

    <select
      v-if="!lockType"
      :class="selectClass"
      :value="fin.filters.type"
      @change="update({ type: ($event.target as HTMLSelectElement).value as EntryType | '' })"
    >
      <option value="">{{ t('filters.allTypes') }}</option>
      <option value="receita">{{ t('entryType.receita') }}</option>
      <option value="despesa">{{ t('entryType.despesa') }}</option>
    </select>

    <button
      type="button"
      class="focus-ring inline-flex h-10 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm text-muted transition hover:text-body"
      @click="fin.resetFilters()"
    >
      <IconBase name="refresh-cw" :size="15" /> {{ t('filters.clear') }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useFinStore } from '@/stores/fin'
import type { EntryFilters, PeriodFilter } from '@/data/query'
import type { EntryStatus, EntryType } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'

const props = defineProps<{
  /** lock the type filter to a fixed value (AP = despesa, AR = receita) */
  lockType?: EntryType
}>()

const { t } = useI18n()
const fin = useFinStore()

const selectClass = 'focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body'

const PERIODS: PeriodFilter[] = ['all', '30d', '90d', '180d']
const STATUSES: EntryStatus[] = ['pago', 'pendente', 'vencido']

function update(patch: Partial<EntryFilters>) {
  fin.setFilters(patch)
}

const catList = computed(() =>
  props.lockType ? fin.categories.filter((c) => c.type === props.lockType) : fin.categories
)
</script>
