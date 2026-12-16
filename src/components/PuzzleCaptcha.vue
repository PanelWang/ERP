<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Icon } from '@iconify/vue'
import refreshIcon from '@iconify-icons/mdi/refresh'
import { isCaptchaMatch, PIECE_MAX, TRACK_MAX } from './captcha'

const emit = defineEmits<{ 'update:verified': [value: boolean] }>()
const { t } = useI18n()
const track = ref<SVGSVGElement | null>(null)
const position = ref(0)
const target = ref(0)
const targetY = ref(0)
const status = ref<'ready' | 'failed' | 'verified'>('ready')
const pieceX = computed(() => position.value / TRACK_MAX * PIECE_MAX)
const piecePath = 'M 0 0 H 10 C 10 -6 20 -6 20 0 H 34 V 11 C 40 11 40 21 34 21 V 34 H 22 C 22 28 12 28 12 34 H 0 Z'
let drag: { pointerId: number; x: number; position: number } | null = null

function newPuzzle() {
  target.value = 130 + Math.floor(Math.random() * 91)
  targetY.value = 35 + Math.floor(Math.random() * 31)
  position.value = 0
}

function reset() {
  drag = null
  status.value = 'ready'
  newPuzzle()
  emit('update:verified', false)
}

function verify() {
  if (status.value === 'verified') return
  if (isCaptchaMatch(position.value, target.value)) {
    status.value = 'verified'
    emit('update:verified', true)
  } else {
    newPuzzle()
    status.value = 'failed'
    emit('update:verified', false)
  }
}

function pointerDown(event: PointerEvent) {
  if (status.value === 'verified' || (event.pointerType === 'mouse' && event.button !== 0)) return
  const element = track.value
  if (!element) return
  event.preventDefault()
  status.value = 'ready'
  drag = { pointerId: event.pointerId, x: event.clientX, position: position.value }
  element.setPointerCapture(event.pointerId)
}

function pointerMove(event: PointerEvent) {
  if (!drag || drag.pointerId !== event.pointerId || !track.value) return
  const width = track.value.getBoundingClientRect().width
  if (!width) return
  position.value = Math.max(0, Math.min(TRACK_MAX, drag.position + (event.clientX - drag.x) * 300 / width))
}

function pointerUp(event: PointerEvent) {
  if (!drag || drag.pointerId !== event.pointerId) return
  pointerMove(event)
  drag = null
  verify()
}

function pointerCancel(event: PointerEvent) {
  if (!drag || drag.pointerId !== event.pointerId) return
  drag = null
  position.value = 0
}

function onKeydown(event: KeyboardEvent) {
  if (status.value === 'verified') return
  if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
    event.preventDefault()
    status.value = 'ready'
    position.value = Math.min(TRACK_MAX, position.value + 1)
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
    event.preventDefault()
    status.value = 'ready'
    position.value = Math.max(0, position.value - 1)
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    verify()
  }
}

newPuzzle()
</script>

<template>
  <div>
    <div class="mb-2 flex justify-end">
      <button type="button" class="inline-flex items-center gap-1 text-xs text-muted hover:text-brand" @click="reset"><Icon :icon="refreshIcon" class="text-base" />{{ t('captcha.refresh') }}</button>
    </div>
    <!-- A shared width keeps the 300:128 image within 22vh and aligned with the slider. -->
    <svg viewBox="0 0 300 128" class="mx-auto block w-full max-w-[51.5625vh] rounded-t-lg" role="img" :aria-label="t('captcha.image')">
      <defs>
        <linearGradient id="puzzle-sky" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#285989" /><stop offset="1" stop-color="#102c4a" /></linearGradient>
        <pattern id="puzzle-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#bce3ff" stroke-opacity=".15" /></pattern>
        <g id="puzzle-scene">
          <rect width="300" height="128" fill="url(#puzzle-sky)" />
          <rect width="300" height="128" fill="url(#puzzle-grid)" />
          <circle cx="238" cy="28" r="13" fill="#a4d8ed" opacity=".65" />
          <path d="M0 104 L34 84 54 94 82 71 110 86 137 63 161 76 185 58 205 72 231 54 260 72 300 57 V128 H0Z" fill="#8bbcd0" opacity=".24" />
          <path d="M43 103 V75 L73 61 V76 L103 62 V77 L132 63 V103 Z" fill="#c1dfeb" opacity=".8" />
          <path d="M149 103 V54 H211 V103 M157 54 V34 H166 V54 M192 54 V24 H201 V54" fill="#76a8c0" />
          <path d="M151 62 H210 M151 73 H210 M151 84 H210 M60 87 H69 M82 87 H91 M104 87 H113" stroke="#e0f6ff" stroke-width="3" opacity=".75" />
          <path d="M15 103 H284 M26 113 H274" stroke="#d3edf7" stroke-width="2" opacity=".7" />
          <circle cx="249" cy="90" r="15" fill="none" stroke="#c4e6f4" stroke-width="4" opacity=".6" />
          <circle cx="249" cy="90" r="5" fill="#c4e6f4" opacity=".6" />
        </g>
        <clipPath id="puzzle-piece-clip"><path :d="piecePath" /></clipPath>
      </defs>
      <use href="#puzzle-scene" />
      <path :d="piecePath" :transform="`translate(${target}, ${targetY})`" fill="#071d31" fill-opacity=".72" stroke="#dff5ff" stroke-opacity=".7" stroke-width="1.5" />
      <g :transform="`translate(${pieceX}, ${targetY})`">
        <g clip-path="url(#puzzle-piece-clip)"><use href="#puzzle-scene" :x="-target" :y="-targetY" /></g>
        <path :d="piecePath" fill="none" stroke="white" stroke-width="2" />
      </g>
    </svg>
    <svg ref="track" viewBox="0 0 300 48" preserveAspectRatio="none" class="mx-auto block h-11 w-full max-w-[51.5625vh] touch-none select-none rounded-b-lg outline-offset-2 focus-visible:outline-2 focus-visible:outline-brand" role="slider" tabindex="0" :aria-label="t('captcha.slider')" :aria-valuemin="0" :aria-valuemax="TRACK_MAX" :aria-valuenow="Math.round(position)" :aria-valuetext="t(status === 'verified' ? 'captcha.success' : 'captcha.keyboard')" :aria-disabled="status === 'verified'" @pointermove="pointerMove" @pointerup="pointerUp" @pointercancel="pointerCancel" @keydown="onKeydown">
      <rect width="300" height="48" rx="4" class="fill-page" />
      <rect :width="position + 44" height="48" rx="4" class="fill-brand-soft" />
      <text x="171" y="29" text-anchor="middle" class="fill-muted" font-size="12">{{ t(status === 'verified' ? 'captcha.success' : 'captcha.slider') }}</text>
      <g :transform="`translate(${position}, 0)`" :class="status === 'verified' ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'" @pointerdown="pointerDown">
        <rect x="1" y="1" width="42" height="46" rx="5" class="fill-brand" />
        <path v-if="status === 'verified'" d="M14 24l5 5 10-11" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
        <path v-else d="M13 24h17m-6-6 6 6-6 6" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </g>
    </svg>
    <p class="mt-1 min-h-4 text-xs" :class="status === 'failed' ? 'text-red-500' : 'text-muted'" aria-live="polite">{{ t(status === 'failed' ? 'captcha.failed' : status === 'verified' ? 'captcha.success' : 'captcha.keyboard') }}</p>
  </div>
</template>
