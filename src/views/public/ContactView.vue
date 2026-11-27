<template>
  <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="mx-auto max-w-2xl text-center">
      <h1 class="text-title-md font-bold text-heading">{{ t('contact.title') }}</h1>
      <p class="mt-4 text-muted">{{ t('contact.subtitle') }}</p>
    </div>

    <div class="mt-12 grid gap-8 lg:grid-cols-3">
      <div class="space-y-4 lg:col-span-1">
        <div v-for="c in CHANNELS" :key="c.key" class="surface-card flex items-start gap-3 rounded-2xl border p-5">
          <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <IconBase :name="c.icon" :size="20" />
          </span>
          <div>
            <p class="text-sm font-semibold text-heading">{{ t(`contact.channels.${c.key}.label`) }}</p>
            <p class="text-sm text-muted">{{ t(`contact.channels.${c.key}.value`) }}</p>
          </div>
        </div>
      </div>

      <div class="surface-card rounded-2xl border p-6 shadow-theme-sm lg:col-span-2 md:p-8">
        <div v-if="sent" class="flex flex-col items-center justify-center py-12 text-center">
          <span class="flex h-14 w-14 items-center justify-center rounded-full bg-success-50 text-success-600 dark:bg-success-500/15">
            <IconBase name="check-circle" :size="28" />
          </span>
          <h3 class="mt-4 text-lg font-semibold text-heading">{{ t('contact.thanksTitle') }}</h3>
          <p class="mt-2 text-sm text-muted">{{ t('contact.thanksBody') }}</p>
        </div>
        <form v-else class="space-y-4" @submit.prevent="handleSubmit">
          <div class="grid gap-4 sm:grid-cols-2">
            <input required :placeholder="t('contact.form.name')" :class="inputClass" />
            <input required type="email" :placeholder="t('contact.form.email')" :class="inputClass" />
          </div>
          <input :placeholder="t('contact.form.company')" :class="inputClass" />
          <textarea required :rows="5" :placeholder="t('contact.form.message')" class="w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted focus-ring" />
          <button type="submit" class="focus-ring inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
            <IconBase name="send" :size="16" /> {{ t('contact.form.submit') }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(computed(() => t('nav.contact')))
const ui = useUiStore()
const sent = ref(false)

const inputClass =
  'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body placeholder:text-muted focus-ring'

const CHANNELS = [
  { icon: 'mail', key: 'email' },
  { icon: 'phone', key: 'phone' },
  { icon: 'map-pin', key: 'address' },
]

function handleSubmit() {
  sent.value = true
  ui.notifySuccess(t('contact.sent'))
}
</script>
