<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import HeroBanner from './HeroBanner.vue'
import CalendarDial from './calendarDial.vue'
import { clockTime, HOUR, MINUTE } from './calendarTime'
import { durationParts } from './records'

const props = defineProps({
  today: { type: Date, required: true },
  entries: { type: Array, required: true },
})
const emit = defineEmits(['add', 'delete'])

const fullDate = computed(() => new Intl.DateTimeFormat('ru', {
  day: 'numeric', month: 'long', weekday: 'short',
}).format(props.today))
const localHours = () => props.today.getHours() * HOUR + props.today.getMinutes() * MINUTE
const start = ref(localHours())
const end = ref(start.value + 15 * MINUTE)
const message = ref('')
const selectedId = ref(null)
const scrollArea = ref(null)

const selected = computed(() => props.entries.find(entry => entry.id === selectedId.value))
const total = computed(() => {
  return props.entries.reduce((sum, entry) => sum + BigInt(entry.end) - BigInt(entry.start), 0n)
})
const dailyParts = computed(() => durationParts(total.value))

// Extend the ruler past midnight for out-of-day entries. Bound the number
// of ticks even when someone turns the hour dial through hundreds of days.
const axis = computed(() => {
  let first = 0
  let last = 24 * HOUR
  for (const entry of props.entries) {
    first = Math.min(first, entry.start)
    last = Math.max(last, entry.end)
  }
  const step = Math.max(1, Math.ceil((last - first) / (48 * HOUR))) * HOUR
  const lower = Math.floor(first / step) * step
  const count = Math.ceil((last - lower) / step)
  const ticks = Array.from({ length: count + 1 }, (_, index) => (lower + index * step) / HOUR)
  return { lower, span: count * step, ticks, width: count * 76 }
})

const schedule = computed(() => {
  const ends = []
  const items = [...props.entries].sort((a, b) => a.start - b.start || b.end - a.end).map(entry => {
    let lane = ends.findIndex(previousEnd => previousEnd <= entry.start)
    if (lane < 0) lane = ends.length
    ends[lane] = entry.end
    return { entry, lane }
  })
  return { items, height: 45 + Math.max(1, ends.length) * 55 }
})

function scrollToTime(value) {
  if (!scrollArea.value) return
  const { lower, span, width } = axis.value
  scrollArea.value.scrollLeft = (value - lower) / span * width - 18
}

function focusToday() {
  const first = schedule.value.items[0]?.entry.start
  scrollToTime(first ?? localHours())
}

function submit() {
  if (end.value <= start.value || !Number.isSafeInteger(end.value - start.value)) {
    message.value = 'Конец должен быть позже начала.'
    return
  }

  const previousCount = props.entries.length
  emit('add', start.value, end.value)
  nextTick(() => {
    if (props.entries.length <= previousCount) return
    message.value = 'Запись добавлена.'
    scrollToTime(start.value)
  })
}

watch([start, end], () => { message.value = '' })
watch(() => props.today.toDateString(), async () => {
  start.value = localHours()
  end.value = start.value + 15 * MINUTE
  selectedId.value = null
  message.value = ''
  await nextTick()
  focusToday()
})
onMounted(() => nextTick(focusToday))
</script>

<template>
  <div class="calendar-screen">
    <HeroBanner title="Сегодня" :subtitle="fullDate" />
    <div class="calendar-body">
      <section class="day-total" aria-label="Общее время за сегодня">
        <span class="total-icon" aria-hidden="true">⌛︎</span>
        <h2>За сегодня</h2>
        <div class="duration-parts">
          <span v-for="{ value, unit } in dailyParts" :key="unit">
            <strong>{{ value }}</strong><small>{{ unit }}</small>
          </span>
        </div>
      </section>

      <section class="schedule-card" aria-label="Почасовой календарь">
        <header class="schedule-header">
          <h2>Расписание</h2>
          <span aria-hidden="true">← &nbsp; →</span>
        </header>
        <div ref="scrollArea" class="schedule-scroll" tabindex="0" aria-label="Прокрутите расписание по горизонтали">
          <div class="schedule-chart" :style="{ width: axis.width + 'px', height: schedule.height + 'px' }">
            <div class="schedule-ticks" aria-hidden="true">
              <span v-for="tick in axis.ticks" :key="tick">{{ tick < 0 ? '−' : '' }}{{ String(Math.abs(tick)).padStart(2, '0') }}:00</span>
            </div>
            <button
              v-for="{ entry, lane } in schedule.items"
              :key="entry.id"
              type="button"
              class="schedule-event"
              :class="{ 'schedule-event--active': entry.id === selectedId }"
              :style="{
                left: (entry.start - axis.lower) / axis.span * 100 + '%',
                width: (entry.end - entry.start) / axis.span * 100 + '%',
                top: 38 + lane * 55 + 'px',
              }"
              :title="entry.title + ' · ' + clockTime(entry.start) + ' — ' + clockTime(entry.end)"
              @click="selectedId = entry.id"
            >
              <strong>{{ entry.title }}</strong>
              <small>{{ clockTime(entry.start) }} — {{ clockTime(entry.end) }}</small>
            </button>
          </div>
        </div>
        <p v-if="selected" class="schedule-detail" aria-live="polite">
          <b>{{ selected.title }}</b>
          <span>{{ clockTime(selected.start) }} — {{ clockTime(selected.end) }}</span>
          <button v-if="!selected.id.startsWith('first-day-')" type="button" @click="emit('delete', selected.id)">Удалить</button>
        </p>
        <p v-else-if="entries.length === 0" class="schedule-detail">Пока весь день свободен.</p>
      </section>

      <form class="record-form" @submit.prevent="submit">
        <h2><span class="record-plus" aria-hidden="true">+</span>Добавить запись</h2>
        <p class="dial-hint">Выбери шаг и крути диски.</p>
        <div class="dial-pair">
          <CalendarDial v-model="start" label="Начало" />
          <CalendarDial v-model="end" label="Конец" />
        </div>
        <div class="button-container">
          <button class="add-entry" type="submit">Добавить</button>
          <p class="hidden-flag">flag_procrastination</p>
        </div>
        <p v-if="message" role="status" class="record-message">{{ message }}</p>
      </form>
    </div>
  </div>
</template>

<style scoped>
.calendar-body {
  width: min(94%, 880px);
  margin: 0 auto;
  padding-bottom: clamp(24px, 5vw, 55px);
  display: grid;
  gap: clamp(15px, 3vw, 26px);
  color: #381b4e;
}
.calendar-body h2 {
  margin: 0;
  font: 700 clamp(20px, 4vw, 31px)/1.14 Georgia, serif;
}
.day-total, .schedule-card, .record-form {
  border: 1px solid #fff9;
  border-radius: clamp(24px, 4vw, 36px);
  background: linear-gradient(125deg, #fff8f6df, #f8edfbce);
  box-shadow: inset 0 1px 2px #fff, 0 8px 26px #88639e18;
}
.day-total {
  padding: clamp(12px, 3vw, 23px);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 7px clamp(8px, 2vw, 20px);
  background: linear-gradient(115deg, #faf0ffdb, #eadbf3e3);
}
.total-icon {
  display: grid;
  place-items: center;
  width: clamp(30px, 5vw, 46px);
  height: clamp(30px, 5vw, 46px);
  border-radius: 30%;
  background: #fff9;
  color: #83659e;
  font: 23px/1 'Segoe UI Symbol', sans-serif;
}
.day-total h2 { font-size: clamp(16px, 2.7vw, 24px); }
.duration-parts {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: clamp(6px, 2vw, 18px);
  font-family: Georgia, serif;
  font-variant-numeric: tabular-nums;
}
.duration-parts span { white-space: nowrap; }
.duration-parts strong { font-size: clamp(18px, 4vw, 38px); }
.duration-parts small { margin-left: 2px; font-size: clamp(10px, 1.8vw, 17px); }
.schedule-card { padding: clamp(12px, 2.5vw, 24px); min-width: 0; }
.schedule-header { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 12px; }
.schedule-header span { color: #83649b; }
.schedule-scroll {
  overflow: auto;
  max-height: 340px;
  border-radius: 12px;
  border: 1px solid #d5c1de;
  background: #fffc;
  scrollbar-color: #bca3d1 #f0e5f5;
  scrollbar-width: thin;
}
.schedule-chart {
  position: relative;
  box-sizing: content-box;
  border-right: 40px solid transparent;
  background: repeating-linear-gradient(90deg, #c0a3ce66 0 1px, transparent 1px 76px);
}
.schedule-ticks {
  position: sticky;
  z-index: 1;
  top: 0;
  height: 28px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid #d6c6df;
  background: #f7effa;
  color: #785d89;
  font: 12px/1 Arial, sans-serif;
  font-variant-numeric: tabular-nums;
}
.schedule-ticks span { flex: 0 0 76px; padding-left: 4px; box-sizing: border-box; }
.schedule-ticks span:last-child { flex-basis: 40px; }
.schedule-event {
  position: absolute;
  box-sizing: border-box;
  min-width: 5px;
  height: 46px;
  overflow: hidden;
  padding: 5px 0;
  border: 1px solid #c6a9da;
  border-left: 3px solid #9766b1;
  border-radius: 8px;
  color: #43255c;
  background: linear-gradient(120deg, #e0c3f1, #efe1f6);
  text-align: left;
  cursor: pointer;
}
.schedule-event--active { border-color: #9c5e87; background: linear-gradient(120deg, #f5cad7, #f9e3eb); }
.schedule-event strong, .schedule-event small {
  display: block;
  margin-inline: 5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.schedule-event strong { font: bold 15px Georgia, serif; }
.schedule-event small { margin-top: 3px; font-size: 10px; }
.schedule-detail, .dial-hint, .record-message {
  margin: 9px 1px 0;
  font-size: 13px;
  color: #795b87;
}
.schedule-detail { display: flex; flex-wrap: wrap; gap: 3px 10px; overflow-wrap: anywhere; }
.record-form { padding: clamp(14px, 3vw, 27px); text-align: center; }
.record-form h2 { display: flex; align-items: center; gap: 10px; font-style: italic; }
.record-plus {
  display: inline-grid;
  place-items: center;
  width: clamp(27px, 5vw, 37px);
  height: clamp(27px, 5vw, 37px);
  border-radius: 31%;
  color: white;
  background: linear-gradient(140deg, #ffa1a0, #f66566);
  font: 500 25px/1 Arial, sans-serif;
}
.dial-hint { margin: 8px 0 15px; text-align: left; }
.dial-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(6px, 2vw, 18px);
}
.add-entry {
  min-width: 46%;
  padding: 10px 24px 12px;
  border: 1px solid #ffb6a8;
  border-radius: 999px;
  background: linear-gradient(170deg, #ff9588, #f26361 70%, #e85050);
  box-shadow: inset 0 1px 2px #ffe0ca88, 0 5px 12px #c96a6a27;
  color: #fff;
  font: 700 clamp(21px, 3.6vw, 30px)/1.2 Georgia, serif;
  cursor: pointer;
}
.add-entry:active { transform: translateY(1px); }
.button-container { margin-top: 20px; position: relative; }
.hidden-flag { 
  position: absolute;
  display: block;
  top: 0;
  left: 50%;
  transform: translate(0, -50%);
  z-index: -1;
}
</style>
