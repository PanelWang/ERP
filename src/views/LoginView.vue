<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { NAlert, NButton, NCheckbox, NDivider, NForm, NFormItem, NInput, NModal, NPopover } from 'naive-ui'
import { Icon } from '@iconify/vue'
import factoryIcon from '@iconify-icons/mdi/factory'
import accountIcon from '@iconify-icons/mdi/account-outline'
import lockIcon from '@iconify-icons/mdi/lock-outline'
import arrowIcon from '@iconify-icons/mdi/arrow-right'
import shieldIcon from '@iconify-icons/mdi/shield-check-outline'
import closeIcon from '@iconify-icons/mdi/close'
import wechatIcon from '@iconify-icons/simple-icons/wechat'
import alipayIcon from '@iconify-icons/simple-icons/alipay'
import { useAuthStore } from '../stores/auth'
import { errorCode } from '../api/client'
import { errorMessage } from '../i18n'
import type { SocialProvider } from '../types'
import IndustrialIllustration from '../components/IndustrialIllustration.vue'
import PuzzleCaptcha from '../components/PuzzleCaptcha.vue'
import SettingsControls from '../components/SettingsControls.vue'

const REMEMBERED_USERNAME_KEY = 'erp-demo-username'
const rememberedUsername = localStorage.getItem(REMEMBERED_USERNAME_KEY) ?? ''
const { t } = useI18n()
const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const username = ref(rememberedUsername)
const password = ref('')
const remember = ref(Boolean(rememberedUsername))
const verified = ref(false)
const captchaOpen = ref(false)
const captchaTrigger = ref<HTMLElement | null>(null)
const loading = ref(false)
const error = ref('')
const forgotOpen = ref(false)
const forgotUsername = ref('')
const forgotError = ref('')
const forgotDone = ref(false)
const socialOpen = ref(false)
const socialProvider = ref<SocialProvider>('wechat')
const socialLoading = ref(false)
const socialError = ref('')

watch(remember, (value) => {
  if (!value) localStorage.removeItem(REMEMBERED_USERNAME_KEY)
})

function saveRememberedUsername(value: string) {
  if (remember.value) localStorage.setItem(REMEMBERED_USERNAME_KEY, value)
  else localStorage.removeItem(REMEMBERED_USERNAME_KEY)
}

async function navigateAfterLogin() {
  const redirect = route.query.redirect
  await router.replace(typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : '/')
}

function setCaptchaOpen(value: boolean) {
  if (value) {
    verified.value = false
    if (error.value === 'captchaRequired') error.value = ''
    void nextTick(() => {
      requestAnimationFrame(() => {
        if (captchaOpen.value) document.getElementById('captcha-popover')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      })
    })
  }
  captchaOpen.value = value
}

function closeCaptcha() {
  captchaOpen.value = false
  void nextTick(() => captchaTrigger.value?.querySelector('button')?.focus())
}

function updateCaptcha(value: boolean) {
  verified.value = value
  if (value) closeCaptcha()
}

async function submit() {
  error.value = ''
  if (!username.value.trim() || !password.value) {
    error.value = 'required'
    return
  }
  if (!verified.value) {
    error.value = 'captchaRequired'
    return
  }
  loading.value = true
  try {
    await auth.login(username.value.trim(), password.value, remember.value)
    saveRememberedUsername(username.value.trim())
    await navigateAfterLogin()
  } catch (reason) {
    error.value = errorCode(reason)
    verified.value = false
  } finally {
    loading.value = false
  }
}

function openForgot() {
  forgotUsername.value = username.value
  forgotError.value = ''
  forgotDone.value = false
  forgotOpen.value = true
}

function simulateRecovery() {
  const account = forgotUsername.value.trim()
  if (!account) {
    forgotError.value = 'forgotRequired'
  } else if (account !== 'admin' && account !== 'user') {
    forgotError.value = 'forgotUnknown'
  } else {
    forgotError.value = ''
    forgotDone.value = true
  }
}

function openSocial(provider: SocialProvider) {
  socialProvider.value = provider
  socialError.value = ''
  socialOpen.value = true
}

async function simulateSocialLogin() {
  socialError.value = ''
  socialLoading.value = true
  try {
    await auth.socialLogin(socialProvider.value, remember.value)
    saveRememberedUsername('user')
    socialOpen.value = false
    await navigateAfterLogin()
  } catch (reason) {
    socialError.value = errorCode(reason)
  } finally {
    socialLoading.value = false
  }
}
</script>

<template>
  <div class="grid min-h-screen bg-surface lg:grid-cols-[minmax(0,1.05fr)_minmax(480px,0.95fr)] [@media(hover:none)_and_(pointer:coarse)]:!grid-cols-1">
    <aside class="relative hidden min-h-screen overflow-hidden bg-[#102e53] px-[9%] py-6 text-white lg:flex lg:flex-col [@media(hover:none)_and_(pointer:coarse)]:!hidden">
      <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_24%_18%,#3174aa80,transparent_50%),radial-gradient(ellipse_at_90%_88%,#3266a080,transparent_48%)]" />
      <div class="pointer-events-none absolute inset-0 bg-[linear-gradient(#ffffff08_1px,transparent_1px),linear-gradient(90deg,#ffffff08_1px,transparent_1px)] bg-size-[48px_48px]" />
      <div class="relative z-10 flex items-center gap-3">
        <span class="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#438de1] text-[26px] shadow-lg shadow-[#071b35]/20"><Icon :icon="factoryIcon" /></span>
        <div><strong class="block text-xl tracking-[.03em]">{{ t('app.name') }}</strong><span class="text-xs text-[#b8d5ec]">{{ t('app.subtitle') }}</span></div>
      </div>
      <div class="relative z-10 mx-auto flex w-full max-w-[620px] flex-1 flex-col justify-center py-6">
        <div class="mb-3 inline-flex w-fit items-center gap-2 rounded-full border border-[#9ed9ff]/25 bg-[#b9e2ff]/10 px-3 py-1.5 text-[11px] font-semibold tracking-[.12em] text-[#c8e8ff]"><span class="h-1.5 w-1.5 rounded-full bg-[#7fe2da]" />{{ t('login.heroTag') }}</div>
        <h1 class="text-[clamp(30px,3vw,42px)] leading-[1.3] font-bold tracking-[-.03em]">{{ t('login.heroTitle') }}<br /><span class="text-[#8ed4ff]">{{ t('login.heroHighlight') }}</span></h1>
        <p class="mt-3 max-w-[470px] text-sm leading-7 text-[#b8d5ec]">{{ t('login.heroDescription') }}</p>
        <IndustrialIllustration class="mt-3 max-h-[min(32vh,320px)]" />
        <div class="mt-1 flex flex-wrap gap-3 text-xs font-medium text-[#d9efff]">
          <span class="rounded-lg border border-[#b8e3ff]/20 bg-white/5 px-4 py-2">{{ t('login.featurePlanning') }}</span>
          <span class="rounded-lg border border-[#b8e3ff]/20 bg-white/5 px-4 py-2">{{ t('login.featureInventory') }}</span>
          <span class="rounded-lg border border-[#b8e3ff]/20 bg-white/5 px-4 py-2">{{ t('login.featureInsights') }}</span>
        </div>
      </div>
      <div class="relative z-10 flex items-center justify-between gap-4 text-xs text-[#a6c5dc]"><span>{{ t('login.eyebrow') }}</span><span>{{ t('login.heroFooter') }}</span></div>
    </aside>
    <section class="flex min-h-screen min-w-0 flex-col bg-surface">
      <header class="flex flex-wrap items-center justify-between gap-3 px-5 py-2 max-[360px]:gap-1 max-[360px]:px-2 sm:px-8 lg:justify-end [@media(hover:none)_and_(pointer:coarse)]:!justify-between">
        <div class="flex items-center gap-2 max-[360px]:gap-1 lg:hidden [@media(hover:none)_and_(pointer:coarse)]:!flex"><span class="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-xl text-white max-[360px]:h-8 max-[360px]:w-8"><Icon :icon="factoryIcon" /></span><strong class="text-base text-foreground max-[360px]:text-xs">{{ t('app.name') }}</strong></div>
        <SettingsControls class="ml-auto" />
      </header>
      <main class="flex flex-1 items-center justify-center px-5 pb-4 sm:px-8">
        <div class="w-full max-w-[410px]">
          <div class="mb-6 [@media(max-height:700px)]:mb-3"><div class="mb-2 text-[11px] font-bold tracking-[.14em] text-brand">{{ t('login.eyebrow') }}</div><h1 class="text-[30px] leading-tight font-bold tracking-[-.03em] text-foreground">{{ t('login.title') }}</h1><p class="mt-2 min-h-6 text-sm leading-6" :class="error ? 'text-red-500' : 'text-muted'" :role="error ? 'alert' : undefined">{{ error ? (error === 'required' || error === 'captchaRequired' ? t(`login.${error}`) : errorMessage(error)) : t('login.subtitle') }}</p></div>
          <n-form @submit.prevent="submit">
            <div class="mb-4 [@media(max-height:700px)]:mb-2"><n-form-item :label="t('login.username')" :show-feedback="false"><n-input v-model:value="username" size="large" :input-props="{ autocomplete: 'username', name: 'username', 'aria-label': t('login.username') }" :placeholder="t('login.usernamePlaceholder')"><template #prefix><Icon :icon="accountIcon" class="text-lg text-muted" /></template></n-input></n-form-item></div>
            <div class="mb-4 [@media(max-height:700px)]:mb-2"><n-form-item :label="t('login.password')" :show-feedback="false"><n-input v-model:value="password" size="large" type="password" show-password-on="click" :input-props="{ autocomplete: 'current-password', name: 'password', 'aria-label': t('login.password') }" :placeholder="t('login.passwordPlaceholder')"><template #prefix><Icon :icon="lockIcon" class="text-lg text-muted" /></template></n-input></n-form-item></div>
            <n-popover id="captcha-popover" :show="captchaOpen" trigger="click" placement="top" :flip="false" :animated="false" width="trigger" role="dialog" :aria-label="t('captcha.title')" @update:show="setCaptchaOpen" @keydown.esc.stop.prevent="closeCaptcha">
              <template #trigger>
                <span ref="captchaTrigger" class="block"><n-button block size="large" secondary :type="verified ? 'success' : 'default'" aria-haspopup="dialog" aria-controls="captcha-popover" :aria-expanded="captchaOpen" @keydown.esc.stop.prevent="closeCaptcha"><template #icon><Icon :icon="shieldIcon" /></template><span aria-live="polite">{{ t(verified ? 'captcha.verifiedButton' : 'captcha.button') }}</span></n-button></span>
              </template>
              <div v-if="captchaOpen">
                <div class="mb-2 flex items-center justify-between gap-3"><strong class="text-sm text-foreground">{{ t('captcha.title') }}</strong><button type="button" class="inline-flex items-center justify-center rounded p-1 text-lg text-muted hover:text-foreground" :aria-label="t('captcha.close')" @click="closeCaptcha"><Icon :icon="closeIcon" /></button></div>
                <PuzzleCaptcha @update:verified="updateCaptcha" />
              </div>
            </n-popover>
            <div class="mt-4 mb-5 flex items-center justify-between gap-3 [@media(max-height:700px)]:mt-2 [@media(max-height:700px)]:mb-3"><n-checkbox v-model:checked="remember">{{ t('login.remember') }}</n-checkbox><button type="button" class="text-sm font-medium text-brand hover:opacity-80" @click="openForgot">{{ t('login.forgot') }}</button></div>
            <n-button type="primary" attr-type="submit" block size="large" :loading="loading">{{ t('login.submit') }}<template #icon><Icon :icon="arrowIcon" /></template></n-button>
          </n-form>
          <n-divider class="!my-5 [@media(max-height:700px)]:!my-3"><span class="text-xs text-muted">{{ t('login.socialDivider') }}</span></n-divider>
          <div class="grid grid-cols-2 gap-3">
            <n-button block size="large" @click="openSocial('wechat')"><template #icon><Icon :icon="wechatIcon" class="text-[#16a765]" /></template>{{ t('login.wechat') }}</n-button>
            <n-button block size="large" @click="openSocial('alipay')"><template #icon><Icon :icon="alipayIcon" class="text-[#1677ff]" /></template>{{ t('login.alipay') }}</n-button>
          </div>
          <div class="mt-5 rounded-lg border border-line bg-page px-4 py-3 text-xs leading-5 text-muted [@media(max-height:700px)]:mt-3 [@media(max-height:700px)]:py-2"><strong class="block text-foreground">{{ t('login.hint') }}</strong><div class="flex flex-wrap gap-x-3"><span>{{ t('login.admin') }}</span><span>{{ t('login.user') }}</span></div><p>{{ t('app.demoNotice') }}</p></div>
        </div>
      </main>
    </section>
    <n-modal v-model:show="forgotOpen" preset="card" :title="t('login.forgotTitle')" class="!w-[min(440px,calc(100vw-32px))]">
      <p class="mb-4 text-sm leading-6 text-muted">{{ t('login.forgotDescription') }}</p>
      <n-alert v-if="forgotDone" type="info" :bordered="false">{{ t('login.forgotResult') }}</n-alert>
      <n-form v-else @submit.prevent="simulateRecovery">
        <n-form-item :label="t('login.username')" :feedback="forgotError ? t(`login.${forgotError}`) : undefined" :validation-status="forgotError ? 'error' : undefined"><n-input v-model:value="forgotUsername" :input-props="{ 'aria-label': t('login.username') }" :placeholder="t('login.usernamePlaceholder')" /></n-form-item>
        <div class="flex justify-end gap-3"><n-button @click="forgotOpen = false">{{ t('login.cancel') }}</n-button><n-button type="primary" attr-type="submit">{{ t('login.forgotSubmit') }}</n-button></div>
      </n-form>
    </n-modal>
    <n-modal v-model:show="socialOpen" preset="card" :title="t('login.socialTitle', { provider: t(socialProvider === 'wechat' ? 'login.wechatProvider' : 'login.alipayProvider') })" :mask-closable="!socialLoading" :closable="!socialLoading" class="!w-[min(440px,calc(100vw-32px))]">
      <n-alert type="info" :bordered="false">{{ t('login.socialDescription', { provider: t(socialProvider === 'wechat' ? 'login.wechatProvider' : 'login.alipayProvider') }) }}</n-alert>
      <n-alert v-if="socialError" type="error" :bordered="false" class="mt-4">{{ errorMessage(socialError) }}</n-alert>
      <div class="mt-5 flex justify-end gap-3"><n-button :disabled="socialLoading" @click="socialOpen = false">{{ t('login.cancel') }}</n-button><n-button type="primary" :loading="socialLoading" @click="simulateSocialLogin">{{ t('login.socialConfirm') }}</n-button></div>
    </n-modal>
  </div>
</template>
