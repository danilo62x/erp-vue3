<template>
  <div>
    <PageHeader
      :title="t('settings.title')"
      :subtitle="t('settings.subtitle')"
      :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('appNav.settings') }]"
    />
    <div class="surface-card rounded-2xl border p-5 shadow-theme-sm md:p-6">
      <Tabs v-model="tab" :tabs="tabs">
        <!-- Profile -->
        <template #tab-0>
          <form class="max-w-lg space-y-4" @submit.prevent="saveProfile">
            <div>
              <label class="mb-2 block text-sm font-medium text-heading">{{ t('auth.name') }}</label>
              <input v-model="name" :class="inputClass" />
            </div>
            <div>
              <label class="mb-2 block text-sm font-medium text-heading">{{ t('auth.email') }}</label>
              <input v-model="email" type="email" :class="inputClass" />
            </div>
            <div>
              <label class="mb-2 block text-sm font-medium text-heading">{{ t('settings.role') }}</label>
              <input :value="auth.user?.role ?? ''" disabled :class="`${inputClass} opacity-60`" />
            </div>
            <button type="submit" class="focus-ring rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
              {{ t('common.save') }}
            </button>
          </form>
        </template>

        <!-- Company -->
        <template #tab-1>
          <div class="space-y-6">
            <div class="max-w-lg space-y-4">
              <div>
                <label class="mb-2 block text-sm font-medium text-heading">{{ t('settings.companyName') }}</label>
                <input :value="auth.user?.company ?? ''" :class="inputClass" />
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-heading">{{ t('settings.cnpj') }}</label>
                <input value="12.345.678/0001-90" :class="inputClass" />
              </div>
            </div>
            <div>
              <h4 class="mb-3 text-sm font-semibold text-heading">{{ t('settings.bankAccounts') }}</h4>
              <div class="grid gap-3 sm:grid-cols-2">
                <div v-for="a in fin.accounts" :key="a.id" class="surface-card flex items-center gap-3 rounded-xl border p-4">
                  <span class="flex h-10 w-10 items-center justify-center rounded-xl text-white" :style="{ backgroundColor: a.color }">
                    <IconBase name="bank" :size="18" />
                  </span>
                  <div>
                    <p class="text-sm font-medium text-heading">{{ a.name }}</p>
                    <p class="text-xs text-muted">{{ a.bank }} · {{ a.number }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>

        <!-- Chart of accounts -->
        <template #tab-2>
          <div class="surface-card overflow-hidden rounded-xl border">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="border-b border-themed text-muted">
                  <th class="px-5 py-3 font-medium">{{ t('entryForm.category') }}</th>
                  <th class="px-5 py-3 font-medium">{{ t('entryForm.type') }}</th>
                  <th class="px-5 py-3 font-medium">{{ t('settings.group') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="c in fin.categories" :key="c.id" class="border-b border-themed last:border-0">
                  <td class="px-5 py-3 font-medium text-heading">{{ c.name }}</td>
                  <td class="px-5 py-3">
                    <Badge :color="c.type === 'receita' ? 'success' : 'error'">{{ t(`entryType.${c.type}`) }}</Badge>
                  </td>
                  <td class="px-5 py-3 text-muted">{{ t(`category.${c.group}`) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>

        <!-- Notifications -->
        <template #tab-3>
          <div class="max-w-xl space-y-2">
            <label
              v-for="key in NOTIF_ITEMS"
              :key="key"
              class="surface-card flex cursor-pointer items-center justify-between rounded-xl border p-4"
            >
              <div>
                <p class="text-sm font-medium text-heading">{{ t(`settings.notif.${key}.title`) }}</p>
                <p class="text-xs text-muted">{{ t(`settings.notif.${key}.desc`) }}</p>
              </div>
              <input v-model="enabled[key]" type="checkbox" class="h-5 w-5 rounded border-themed accent-brand-500" />
            </label>
          </div>
        </template>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useFinStore } from '@/stores/fin'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs, { type TabItem } from '@/components/ui/Tabs.vue'
import Badge from '@/components/ui/Badge.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(computed(() => t('appNav.settings')))
const auth = useAuthStore()
const ui = useUiStore()
const fin = useFinStore()

const inputClass = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body focus-ring'

const tab = ref(0)
const tabs = computed<TabItem[]>(() => [
  { label: t('settings.tabs.profile'), icon: 'user' },
  { label: t('settings.tabs.company'), icon: 'building' },
  { label: t('settings.tabs.chart'), icon: 'list-checks' },
  { label: t('settings.tabs.notifications'), icon: 'bell' },
])

const name = ref(auth.user?.name ?? '')
const email = ref(auth.user?.email ?? '')

function saveProfile() {
  auth.updateProfile({ name: name.value, email: email.value })
  ui.notifySuccess(t('settings.saved'))
}

const NOTIF_ITEMS = ['overdueAlert', 'dueSoonAlert', 'newInvoice', 'monthlyReport', 'reconcileReminder']
const enabled = reactive<Record<string, boolean>>({
  overdueAlert: true,
  dueSoonAlert: true,
  newInvoice: false,
  monthlyReport: true,
  reconcileReminder: false,
})
</script>
