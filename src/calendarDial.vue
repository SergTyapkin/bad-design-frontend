<script setup>
import { computed, ref } from 'vue'
import { clockTime, HOUR, MINUTE } from './calendarTime'

const props = defineProps({
  modelValue: { type: Number, required: true },
  label: { type: String, required: true },
})
const emit = defineEmits(['update:modelValue'])

const units = [
  { short: 'ч', name: 'Часы', step: HOUR, divisions: 24 },
  { short: 'мин', name: 'Минуты', step: MINUTE, divisions: 60 },
  { short: 'с', name: 'Секунды', step: 1000, divisions: 60 },
  { short: 'мс', name: 'Миллисекунды', step: 1, divisions: 100 },
]
const unit = ref(units[1])
const dragging = ref(false)
const activeAngle = ref(0)
let gesture = null

const displayTime = computed(() => clockTime(props.modelValue))
const dialAngle = computed(() => {
  if (dragging.value) return activeAngle.value
  const steps = props.modelValue / unit.value.step
  return ((steps % unit.value.divisions) / unit.value.divisions) * 360
})

function angleAt(event, bounds) {
  const x = event.clientX - (bounds.left + bounds.width / 2)
  const y = event.clientY - (bounds.top + bounds.height / 2)
  if (Math.hypot(x, y) < 6) return null
  return Math.atan2(y, x) * 180 / Math.PI
}

function move(event) {
  if (event.pointerId !== gesture?.pointerId) return
  const angle = angleAt(event, gesture.bounds)
  if (angle === null) return
  if (gesture.lastAngle !== null) {
    // Keep a continuous rotation when the pointer crosses the edge at ±180°.
    const change = ((angle - gesture.lastAngle + 540) % 360) - 180
    gesture.turn += change
  }
  gesture.lastAngle = angle
  activeAngle.value = gesture.initialAngle + gesture.turn

  const steps = Math.round(gesture.turn * unit.value.divisions / 360)
  updateValue(gesture.initialValue + steps * unit.value.step)
}

function start(event) {
  if (event.button !== 0 || gesture) return
  const dial = event.currentTarget
  const bounds = dial.getBoundingClientRect()
  gesture = {
    pointerId: event.pointerId,
    bounds,
    lastAngle: angleAt(event, bounds),
    turn: 0,
    initialAngle: dialAngle.value,
    initialValue: props.modelValue,
  }
  activeAngle.value = dialAngle.value
  dragging.value = true
  dial.setPointerCapture(event.pointerId)
}

function finish(event) {
  if (event.pointerId !== gesture?.pointerId) return
  if (event.type === 'pointerup') move(event)
  gesture = null
  dragging.value = false
}

function updateValue(value) {
  if (Number.isSafeInteger(value)) emit('update:modelValue', value)
}

function nudge(event) {
  const steps = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }
  if (!Object.hasOwn(steps, event.key)) return
  event.preventDefault()
  updateValue(props.modelValue + steps[event.key] * unit.value.step)
}
</script>

<template>
  <div class="time-dial">
    <h3>{{ label }}</h3>
    <div
      class="time-dial__face"
      :class="{ 'time-dial__face--active': dragging }"
      role="slider"
      tabindex="0"
      :aria-label="label + ', ' + unit.name"
      :aria-valuenow="modelValue"
      :aria-valuemin="Number.MIN_SAFE_INTEGER"
      :aria-valuemax="Number.MAX_SAFE_INTEGER"
      :aria-valuetext="displayTime"
      @pointerdown="start"
      @pointermove="move"
      @pointerup="finish"
      @pointercancel="finish"
      @lostpointercapture="finish"
      @keydown="nudge"
    >
      <div class="time-dial__rotor" :style="{ transform: 'rotate(' + dialAngle + 'deg)' }">
        <span class="time-dial__marker"></span>
      </div>
      <span class="time-dial__readout">
        <strong>{{ displayTime.split('.')[0] }}</strong>
        <small>{{ displayTime.split('.')[1] }} мс</small>
      </span>
    </div>
    <div class="time-dial__units" role="group" :aria-label="'Точность диска «' + label + '»'">
      <button
        v-for="option in units"
        :key="option.short"
        type="button"
        :title="option.name"
        :aria-label="option.name"
        :aria-pressed="option.step === unit.step"
        @click="unit = option"
      >{{ option.short }}</button>
    </div>
  </div>
</template>

<style scoped>
.time-dial {
  display: grid;
  justify-items: center;
  align-content: start;
  gap: 12px;
  min-width: 0;
  padding: clamp(10px, 2.4vw, 25px) clamp(5px, 1vw, 14px);
  border: 1px solid #fff9;
  border-radius: 24px;
  background: linear-gradient(150deg, #f8f2ffea, #e8dbf5bd);
}
.time-dial h3 {
  margin: 0;
  color: #382044;
  font: bold clamp(18px, 3.8vw, 25px)/1.15 Georgia, serif;
}
.time-dial__face {
  position: relative;
  width: min(100%, 178px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: linear-gradient(150deg, #fbf3ff, #d5bee9 70%, #b099cd);
  border: 1px solid #b191c77d;
  box-shadow: inset 0 2px 3px #fff, 0 5px 10px #684a812b;
  touch-action: none;
  user-select: none;
  cursor: grab;
}
.time-dial__face--active { cursor: grabbing; }
.time-dial__rotor {
  position: absolute;
  inset: 5%;
  border-radius: 50%;
  background: repeating-conic-gradient(#76518d99 0 1.1deg, transparent 1.1deg 6deg);
  pointer-events: none;
}
.time-dial__marker {
  position: absolute;
  top: -1%;
  left: 48%;
  width: 4%;
  height: 14%;
  border-radius: 30px;
  background: #fa726f;
  box-shadow: 0 1px 3px #873d5852;
}
.time-dial__readout {
  position: absolute;
  inset: 17%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #351747;
  background: linear-gradient(145deg, #fff8f8, #e8daf7);
  box-shadow: inset 0 2px 3px #fff, 0 2px 5px #663e8540;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}
.time-dial__readout strong {
  font: bold clamp(12px, 3.3vw, 22px)/1.2 Georgia, serif;
}
.time-dial__readout small {
  font-size: clamp(10px, 2.4vw, 13px);
  color: #795782;
}
.time-dial__units {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  padding: 2px;
  border-radius: 999px;
  background: #d7c6e5a8;
}
.time-dial__units button {
  border: 0;
  border-radius: inherit;
  padding: 4px clamp(4px, 1vw, 10px);
  min-height: 26px;
  background: transparent;
  color: #694976;
  cursor: pointer;
  font: inherit;
  font-size: 12px;
}
.time-dial__units button[aria-pressed=true] {
  background: #fff7f9;
  color: #522b63;
  box-shadow: 0 1px 5px #774e8d2b;
}
</style>
