<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { NAlert, NButton, NEmpty, NForm, NFormItem, NInput, NInputNumber, NModal, NPopconfirm, NSpin, useMessage } from 'naive-ui'
import { useI18n } from 'vue-i18n'
import { Icon } from '@iconify/vue'
import plusIcon from '@iconify-icons/mdi/plus'
import { api } from '../api'
import { errorCode } from '../api/client'
import { errorMessage } from '../i18n'
import type { DemoRecord } from '../types'

const { t } = useI18n()
const message = useMessage()
const records = ref<DemoRecord[]>([])
const loading = ref(false)
const saving = ref(false)
const error = ref('')
const modalOpen = ref(false)
const editingId = ref<number | null>(null)
const form = reactive<{ code: string; name: string; quantity: number | null }>({ code: '', name: '', quantity: 0 })

async function load() {
  loading.value = true
  error.value = ''
  try {
    records.value = await api.listRecords()
  } catch (reason) {
    error.value = errorCode(reason)
  } finally {
    loading.value = false
  }
}

function openEditor(record?: DemoRecord) {
  editingId.value = record?.id ?? null
  form.code = record?.code ?? ''
  form.name = record?.name ?? ''
  form.quantity = record?.quantity ?? 0
  modalOpen.value = true
}

async function save() {
  if (!form.code.trim() || !form.name.trim() || form.quantity === null || !Number.isInteger(form.quantity) || form.quantity < 0) {
    message.error(t('records.validation'))
    return
  }
  saving.value = true
  try {
    const input = { code: form.code, name: form.name, quantity: form.quantity }
    if (editingId.value === null) await api.createRecord(input)
    else await api.updateRecord(editingId.value, input)
    modalOpen.value = false
    message.success(t('records.saved'))
    await load()
  } catch (reason) {
    message.error(errorMessage(errorCode(reason)))
  } finally {
    saving.value = false
  }
}

async function remove(record: DemoRecord) {
  try {
    await api.deleteRecord(record.id)
    message.success(t('records.deleted'))
    await load()
  } catch (reason) {
    message.error(errorMessage(errorCode(reason)))
  }
}

onMounted(load)
</script>

<template>
  <div class="w-full">
    <div class="mb-5 flex justify-end"><n-button type="primary" @click="openEditor()"><template #icon><Icon :icon="plusIcon" /></template>{{ t('records.add') }}</n-button></div>
    <n-alert v-if="error" type="error" class="mb-5">{{ errorMessage(error) }}</n-alert>
    <div class="rounded-xl border border-line bg-surface px-5 py-[6px] shadow-[0_4px_18px_#172b4d08]">
      <n-spin :show="loading">
        <div v-if="!error && records.length" class="overflow-x-auto">
          <table class="w-full border-collapse text-left text-sm whitespace-nowrap"><thead><tr class="[&>th]:border-b [&>th]:border-line [&>th]:px-[14px] [&>th]:py-[17px] [&>th]:text-xs [&>th]:font-semibold [&>th]:text-muted"><th>{{ t('records.code') }}</th><th>{{ t('records.name') }}</th><th>{{ t('records.quantity') }}</th><th>{{ t('records.actions') }}</th></tr></thead>
            <tbody><tr v-for="record in records" :key="record.id" class="[&>td]:border-b [&>td]:border-line [&>td]:px-[14px] [&>td]:py-[17px] last:[&>td]:border-b-0"><td class="font-semibold text-brand">{{ record.code }}</td><td>{{ record.name }}</td><td>{{ record.quantity }}</td><td class="flex gap-[18px]"><n-button text type="primary" @click="openEditor(record)">{{ t('records.edit') }}</n-button><n-popconfirm @positive-click="remove(record)"><template #trigger><n-button text type="error">{{ t('records.delete') }}</n-button></template>{{ t('records.deleteConfirm', { name: record.name }) }}</n-popconfirm></td></tr></tbody>
          </table>
        </div>
        <n-empty v-else-if="!error && !loading" :description="t('records.empty')" class="p-[50px]" />
      </n-spin>
    </div>
    <n-modal v-model:show="modalOpen" preset="card" :title="t(editingId === null ? 'records.add' : 'records.edit')" class="!w-[min(480px,calc(100vw-32px))]">
      <n-form @submit.prevent="save">
        <n-form-item :label="t('records.code')"><n-input v-model:value="form.code" /></n-form-item>
        <n-form-item :label="t('records.name')"><n-input v-model:value="form.name" /></n-form-item>
        <n-form-item :label="t('records.quantity')"><n-input-number v-model:value="form.quantity" :min="0" :precision="0" class="!w-full" /></n-form-item>
        <div class="flex justify-end gap-[10px]"><n-button @click="modalOpen = false">{{ t('records.cancel') }}</n-button><n-button type="primary" attr-type="submit" :loading="saving">{{ t('records.save') }}</n-button></div>
      </n-form>
    </n-modal>
  </div>
</template>
