// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import type { App } from 'vue'

const navigation = vi.hoisted(() => ({ replace: vi.fn().mockResolvedValue(undefined) }))

vi.mock('vue-router', () => ({
  useRoute: () => ({ query: {} }),
  useRouter: () => navigation,
}))

vi.mock('naive-ui', async () => {
  const { defineComponent, h } = await import('vue')
  const container = defineComponent({
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      return () => h('div', attrs, slots.default?.())
    },
  })
  return {
    NAlert: container,
    NCheckbox: container,
    NDivider: container,
    NFormItem: container,
    NButton: defineComponent({
      inheritAttrs: false,
      props: { attrType: String },
      setup(props, { attrs, slots }) {
        return () => h('button', { ...attrs, type: props.attrType ?? 'button' }, slots.default?.())
      },
    }),
    NForm: defineComponent({
      inheritAttrs: false,
      setup(_, { attrs, slots }) {
        return () => h('form', attrs, slots.default?.())
      },
    }),
    NInput: defineComponent({
      props: { value: String, type: String, inputProps: Object },
      emits: ['update:value'],
      setup(props, { emit }) {
        return () => h('input', {
          ...props.inputProps,
          value: props.value,
          type: props.type ?? 'text',
          onInput: (event: Event) => emit('update:value', (event.target as HTMLInputElement).value),
        })
      },
    }),
    NPopover: defineComponent({
      inheritAttrs: false,
      props: { show: Boolean, placement: String, flip: Boolean },
      emits: ['update:show'],
      setup(props, { attrs, emit, slots }) {
        return () => h('div', [
          h('div', { onClick: () => emit('update:show', !props.show) }, slots.trigger?.()),
          props.show ? h('section', { ...attrs, 'data-placement': props.placement, 'data-flip': String(props.flip) }, slots.default?.()) : null,
        ])
      },
    }),
    NModal: defineComponent({
      props: { show: Boolean, title: String },
      emits: ['update:show'],
      setup(props, { emit, slots }) {
        return () => props.show ? h('section', { role: 'dialog', 'aria-label': props.title }, [
          h('button', { type: 'button', 'data-test': 'close', onClick: () => emit('update:show', false) }, 'close'),
          slots.default?.(),
        ]) : null
      },
    }),
  }
})

vi.mock('../src/components/SettingsControls.vue', () => ({ default: { render: () => null } }))
vi.mock('../src/components/IndustrialIllustration.vue', () => ({ default: { render: () => null } }))
vi.mock('../src/components/PuzzleCaptcha.vue', async () => {
  const { defineComponent, h } = await import('vue')
  return {
    default: defineComponent({
      emits: ['update:verified'],
      setup(_, { emit }) {
        return () => h('div', { 'data-test': 'puzzle' }, [
          h('button', { type: 'button', 'data-test': 'fail', onClick: () => emit('update:verified', false) }, 'fail'),
          h('button', { type: 'button', 'data-test': 'pass', onClick: () => emit('update:verified', true) }, 'pass'),
        ])
      },
    }),
  }
})

import LoginView from '../src/views/LoginView.vue'
import { i18n } from '../src/i18n'
import { useAuthStore } from '../src/stores/auth'

let app: App
let root: HTMLDivElement
let login: ReturnType<typeof vi.spyOn>

async function click(selector: string) {
  const element = root.querySelector<HTMLButtonElement>(selector)
  expect(element).not.toBeNull()
  element!.click()
  await nextTick()
}

async function clickButton(text: string) {
  const element = [...root.querySelectorAll('button')].find((item) => item.textContent?.trim() === text)
  expect(element).toBeDefined()
  element!.click()
  await nextTick()
}

async function submit() {
  root.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  await Promise.resolve()
  await nextTick()
}

beforeEach(async () => {
  localStorage.clear()
  sessionStorage.clear()
  i18n.global.locale.value = 'zh-CN'
  navigation.replace.mockClear()
  const pinia = createPinia()
  setActivePinia(pinia)
  login = vi.spyOn(useAuthStore(), 'login').mockResolvedValue(undefined)
  root = document.createElement('div')
  document.body.appendChild(root)
  app = createApp(LoginView)
  app.use(pinia).use(i18n).mount(root)
  for (const [name, value] of [['username', 'admin'], ['password', 'admin123']]) {
    const input = root.querySelector<HTMLInputElement>(`input[name="${name}"]`)!
    input.value = value
    input.dispatchEvent(new Event('input', { bubbles: true }))
  }
  await nextTick()
})

afterEach(() => {
  app.unmount()
  root.remove()
  vi.restoreAllMocks()
})

describe('login puzzle popover', () => {
  it('requires verification, opens only on request, and logs in only after a separate submit', async () => {
    expect(root.querySelector('[data-test="puzzle"]')).toBeNull()
    await submit()
    expect(root.textContent).toContain('请先完成拼图验证')
    expect(login).not.toHaveBeenCalled()

    await clickButton('点击完成图形验证')
    expect(root.querySelector('[role="dialog"] [data-test="puzzle"]')).not.toBeNull()
    expect(root.querySelector('[role="dialog"]')?.getAttribute('data-placement')).toBe('top')
    expect(root.querySelector('[role="dialog"]')?.getAttribute('data-flip')).toBe('false')
    await click('[data-test="fail"]')
    expect(root.querySelector('[role="dialog"]')).not.toBeNull()
    await click('[data-test="pass"]')
    expect(root.querySelector('[role="dialog"]')).toBeNull()
    expect(root.textContent).toContain('验证通过，点击重新验证')
    expect(document.activeElement?.textContent?.trim()).toBe('验证通过，点击重新验证')
    expect(login).not.toHaveBeenCalled()

    await submit()
    expect(login).toHaveBeenCalledWith('admin', 'admin123', false)
    expect(navigation.replace).toHaveBeenCalledWith('/')
  })

  it('clears verification when retrying, cancelling, or an authentication attempt fails', async () => {
    await clickButton('点击完成图形验证')
    await click('[data-test="pass"]')
    await clickButton('验证通过，点击重新验证')
    await click('[aria-label="关闭验证"]')
    await submit()
    expect(login).not.toHaveBeenCalled()
    expect(root.textContent).toContain('请先完成拼图验证')

    await clickButton('点击完成图形验证')
    await click('[data-test="pass"]')
    login.mockRejectedValueOnce(new Error('failed'))
    await submit()
    expect(root.textContent).toContain('点击完成图形验证')
    await submit()
    expect(login).toHaveBeenCalledTimes(1)
  })

  it('closes on Escape from the trigger or puzzle and returns focus to the trigger', async () => {
    await clickButton('点击完成图形验证')
    const trigger = root.querySelector<HTMLButtonElement>('[aria-haspopup="dialog"]')!
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(root.querySelector('[role="dialog"]')).toBeNull()
    expect(document.activeElement).toBe(trigger)

    await clickButton('点击完成图形验证')
    root.querySelector('[data-test="puzzle"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(root.querySelector('[role="dialog"]')).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it('brings the opened panel into view', async () => {
    const scroll = vi.spyOn(HTMLElement.prototype, 'scrollIntoView').mockImplementation(() => {})
    let frame: FrameRequestCallback | undefined
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      frame = callback
      return 1
    })
    await clickButton('点击完成图形验证')
    await nextTick()
    expect(frame).toBeDefined()
    frame!(0)
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' })
  })
})
