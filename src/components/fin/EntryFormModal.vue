<template>
  <ModalBase
    :model-value="open"
    size="lg"
    :title="editing ? t('entryForm.editTitle') : t('entryForm.newTitle')"
    :subtitle="editing ? t('entryForm.editSubtitle') : t('entryForm.newSubtitle')"
    @update:model-value="emit('close')"
  >
    <Form
      :validation-schema="schema"
      :initial-values="initialValues"
      class="space-y-4"
      @submit="onSubmit"
      v-slot="{ values }"
    >
      <FormField name="description" :label="t('entryForm.description')" :placeholder="t('entryForm.descriptionPh')" />

      <div class="grid gap-4 sm:grid-cols-2">
        <FormField name="type" as="select" :label="t('entryForm.type')">
          <option value="receita">{{ t('entryType.receita') }}</option>
          <option value="despesa">{{ t('entryType.despesa') }}</option>
        </FormField>
        <FormField name="amount" type="number" :label="t('entryForm.amount')" placeholder="0,00" />
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <FormField name="categoryId" as="select" :label="t('entryForm.category')">
          <option value="">{{ t('form.choose') }}</option>
          <option v-for="c in catListFor(values.type)" :key="c.id" :value="c.id">{{ c.name }}</option>
        </FormField>
        <FormField name="partyId" as="select" :label="t(`entryForm.${partyKindFor(values.type)}`)">
          <option value="">{{ t('form.choose') }}</option>
          <option v-for="p in partyListFor(values.type)" :key="p.id" :value="p.id">{{ p.name }}</option>
        </FormField>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <FormField name="dueDate" type="date" :label="t('entryForm.dueDate')" />
        <FormField name="accountId" as="select" :label="t('entryForm.account')">
          <option v-for="a in fin.accounts" :key="a.id" :value="a.id">{{ a.name }} · {{ a.bank }}</option>
        </FormField>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <FormField name="costCenter" as="select" :label="t('entryForm.costCenter')">
          <option v-for="cc in COST_CENTERS" :key="cc" :value="cc">{{ t(`costCenter.${cc}`) }}</option>
        </FormField>
        <FormField name="invoiceNumber" :label="t('entryForm.invoice')" placeholder="000.000.000" />
      </div>

      <div class="flex items-center justify-end gap-2 border-t border-themed pt-4">
        <button
          type="button"
          class="focus-ring rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="emit('close')"
        >
          {{ t('common.cancel') }}
        </button>
        <button
          type="submit"
          class="focus-ring rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          {{ editing ? t('common.save') : t('common.create') }}
        </button>
      </div>
    </Form>
  </ModalBase>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Form } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { useI18n } from 'vue-i18n'
import { useFinStore, type EntryDraft } from '@/stores/fin'
import { useUiStore } from '@/stores/ui'
import type { CostCenter, Entry, EntryType } from '@/data/types'
import ModalBase from '@/components/ui/ModalBase.vue'
import FormField from '@/components/ui/FormField.vue'

const props = defineProps<{
  open: boolean
  /** entry being edited; undefined → create */
  entry?: Entry | null
  /** lock the type when opened from AP / AR */
  lockType?: EntryType
}>()

const emit = defineEmits<{ close: [] }>()

const { t } = useI18n()
const fin = useFinStore()
const ui = useUiStore()

const COST_CENTERS: CostCenter[] = ['comercial', 'operacoes', 'administrativo', 'financeiro', 'marketing', 'ti']

const editing = computed(() => Boolean(props.entry))
const defaultType = computed<EntryType>(() => props.lockType ?? props.entry?.type ?? 'despesa')

function toDateInput(iso: string): string {
  return new Date(iso).toISOString().slice(0, 10)
}

const schema = computed(() =>
  toTypedSchema(
    yup.object({
      description: yup.string().trim().required(t('form.required')).min(3, t('form.min', { n: 3 })),
      type: yup.string().oneOf(['receita', 'despesa']).required(),
      categoryId: yup.string().required(t('form.required')),
      amount: yup
        .number()
        .typeError(t('form.number'))
        .positive(t('form.positive'))
        .required(t('form.required')),
      dueDate: yup.string().required(t('form.required')),
      accountId: yup.string().required(t('form.required')),
      costCenter: yup.string().required(t('form.required')),
      partyId: yup.string().required(t('form.required')),
      invoiceNumber: yup.string(),
    })
  )
)

const initialValues = computed(() => ({
  description: props.entry?.description ?? '',
  type: defaultType.value,
  categoryId: props.entry?.categoryId ?? '',
  amount: props.entry?.amount ?? 0,
  dueDate: props.entry ? toDateInput(props.entry.dueDate) : toDateInput(new Date().toISOString()),
  accountId: props.entry?.accountId ?? fin.accounts[0]?.id ?? '',
  costCenter: props.entry?.costCenter ?? 'administrativo',
  partyId: props.entry?.partyId ?? '',
  invoiceNumber: props.entry?.invoiceNumber ?? '',
}))

function catListFor(type: EntryType) {
  return fin.categories.filter((c) => c.type === type)
}
function partyKindFor(type: EntryType) {
  return type === 'receita' ? 'cliente' : 'fornecedor'
}
function partyListFor(type: EntryType) {
  const kind = partyKindFor(type)
  return fin.parties.filter((p) => p.kind === kind)
}

function onSubmit(values: Record<string, any>) {
  const draft: EntryDraft = {
    description: values.description,
    type: values.type,
    categoryId: values.categoryId,
    amount: Number(values.amount),
    dueDate: values.dueDate,
    accountId: values.accountId,
    costCenter: values.costCenter,
    partyId: values.partyId,
    invoiceNumber: values.invoiceNumber || undefined,
  }
  if (editing.value && props.entry) {
    fin.updateEntry(props.entry.id, {
      description: draft.description,
      type: draft.type,
      categoryId: draft.categoryId,
      amount: draft.amount,
      dueDate: new Date(draft.dueDate).toISOString(),
      accountId: draft.accountId,
      costCenter: draft.costCenter,
      partyId: draft.partyId,
      invoiceNumber: draft.invoiceNumber || undefined,
    })
    ui.notifySuccess(t('entryForm.updated'))
  } else {
    fin.addEntry(draft)
    ui.notifySuccess(t('entryForm.created'))
  }
  emit('close')
}
</script>
