<script setup>
import { computed, ref, watch } from 'vue'
import HeroBanner from './HeroBanner.vue'
import { durationParts, localDayKey, monthDurations } from './records.js'

const props = defineProps({
  today: { type: Date, required: true },
  records: { type: Array, required: true },
})

const dayTotals = computed(() => monthDurations(props.today, props.records))
const total = computed(() => dayTotals.value.reduce((sum, duration) => sum + duration, 0n))
const monthName = computed(() => props.today.toLocaleString('ru-RU', { month: 'long', year: 'numeric' }))
const monthKey = computed(() => localDayKey(props.today).slice(0, 7))
const selected = ref(0)
watch(monthKey, () => { selected.value = 0 })

function shortDuration(ms) {
  return durationParts(ms).filter((part) => part.value > 0n)
    .map((part) => `${part.value} ${part.unit}`).join(' ') || '0 мс'
}

const tickStep = computed(() => {
  const maximum = Math.max(1, ...dayTotals.value.map(Number))
  const unit = [3_600_000, 60_000, 1000, 1].find((size) => maximum >= size)
  const rawStep = maximum / unit / 4
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(1, rawStep)))
  const multiplier = [1, 2, 5, 10].find((value) => value * magnitude >= rawStep)
  return multiplier * magnitude * unit
})

const tickCount = computed(() => Math.max(1, Math.ceil(
  Math.max(...dayTotals.value.map(Number)) / tickStep.value,
)))
const scaleMaximum = computed(() => tickCount.value * tickStep.value)
const ticks = computed(() => Array.from({ length: tickCount.value + 1 }, (_, index) => {
  const ms = index * tickStep.value
  const part = durationParts(BigInt(ms)).find((item) => item.value > 0n)
  return { label: part ? `${part.value} ${part.unit}` : '0', position: index / tickCount.value * 100 }
}))

function showDay(index) {
  selected.value = index
}

function changeDay(event, offset) {
  const next = Math.max(0, Math.min(dayTotals.value.length - 1, selected.value + offset))
  showDay(next)
  event.currentTarget.parentElement.children[next].focus()
}
</script>

<template>
  <div class="stats-page">
    <HeroBanner title="Твоя статистика" subtitle="Время уходит красиво" />

    <div class="stats-cards">
      <section class="stat-panel" aria-labelledby="by-day">
        <div class="stat-heading">
          <span class="stat-icon" aria-hidden="true"><i></i><i></i><i></i></span>
          <h2 id="by-day">По дням</h2>
          <span class="stat-month">{{ monthName }}</span>
        </div>

        <div class="chart">
          <div class="axis-labels" aria-hidden="true">
            <span v-for="tick in ticks" :key="tick.position" :style="{ bottom: tick.position + '%' }">
              {{ tick.label }}
            </span>
          </div>

          <div class="chart-field">
            <div class="chart-grid" aria-hidden="true">
              <i v-for="tick in ticks" :key="tick.position" :style="{ bottom: tick.position + '%' }"></i>
            </div>

            <output class="chart-tooltip" aria-live="polite">
              {{ selected + 1 }} число · {{ shortDuration(dayTotals[selected]) }}
            </output>
            <div class="chart-bars" role="group" aria-label="Длительность записей по дням">
              <button
                v-for="(duration, index) in dayTotals"
                :key="index"
                type="button"
                class="day-column"
                :class="{ 'is-selected': index === selected }"
                :aria-label="`${index + 1} число, ${shortDuration(duration)}`"
                :aria-pressed="index === selected"
                :tabindex="index === selected ? 0 : -1"
                @click="showDay(index)"
                @focus="showDay(index)"
                @keydown.left.prevent="changeDay($event, -1)"
                @keydown.right.prevent="changeDay($event, 1)"
              >
                <span
                  v-if="duration > 0n"
                  class="day-fill"
                  :style="{ height: Number(duration) / scaleMaximum * 100 + '%' }"
                ></span>
                <small v-if="index === 0 || (index + 1) % 5 === 0 && index < dayTotals.length - 2 || index === dayTotals.length - 1">
                  {{ index + 1 }}
                </small>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section class="stat-panel month-panel" aria-labelledby="by-month">
        <div class="stat-heading">
          <span class="stat-icon time-icon" aria-hidden="true">⌛︎</span>
          <h2 id="by-month">За месяц</h2>
        </div>
        <div class="stat-total">
          <span v-for="part in durationParts(total)" :key="part.unit">
            <b>{{ part.value }}</b> {{ part.unit }}
          </span>
        </div>
        <a class="stat-calendar" href="#/calendar">В календарь <span aria-hidden="true">›</span></a>
      </section>
    </div>
  </div>
</template>

<style scoped>
.stats-page {
  color: #381b4f;
}

.stats-cards {
  width: min(94%, 940px);
  margin: 0 auto;
  padding-bottom: 4.5rem;
  display: grid;
  gap: clamp(20px, 3vw, 36px);
}

.stat-panel {
  position: relative;
  padding: clamp(18px, 3vw, 36px);
  border: 1px solid rgba(255, 255, 255, .9);
  border-radius: clamp(22px, 3vw, 34px);
  background: linear-gradient(130deg, #fffafaeb, #f8edffc9 65%, #efddffed);
  box-shadow: inset 0 2px 6px #fff, 0 12px 28px -17px #84639b88;
}

.stat-heading {
  display: flex;
  align-items: center;
  gap: clamp(8px, 1.8vw, 18px);
}

.stat-heading h2 {
  margin: 0;
  color: #371947;
  font: bold italic clamp(26px, 4vw, 44px)/1.07 Georgia, 'Times New Roman', serif;
}

.stat-icon {
  width: clamp(33px, 5vw, 52px);
  aspect-ratio: 1;
  display: inline-flex;
  align-items: end;
  justify-content: center;
  gap: 2px;
  box-sizing: border-box;
  padding: 8px 0;
  color: #936eb0;
  border-radius: 30%;
  background: linear-gradient(145deg, #fff, #eedffa);
  box-shadow: inset 0 1px 3px #fff, 0 4px 12px #b395bf2b;
}

.stat-icon i {
  width: 10%;
  height: 45%;
  border-radius: 2px;
  background: #9873b3;
}
.stat-icon i:nth-child(2) { height: 70%; }
.stat-icon i:nth-child(3) { height: 95%; }
.time-icon { align-items: center; padding: 0; font-size: clamp(19px, 3vw, 32px); }

.stat-month {
  margin-left: auto;
  font: 600 clamp(12px, 2vw, 20px)/1.1 Georgia, serif;
  text-transform: capitalize;
  text-align: center;
  padding: .6em .8em;
  border-radius: 999px;
  background: linear-gradient(135deg, #fffc, #e8d2f780);
  box-shadow: inset 0 1px 3px #fff;
}

.chart {
  display: grid;
  grid-template-columns: minmax(27px, auto) minmax(0, 1fr);
  gap: 8px;
  height: clamp(128px, 25vw, 218px);
  margin: 60px 4px 26px 0;
}

.chart-field, .axis-labels { position: relative; }
.axis-labels { min-width: 2.4em; color: #856495; font: 12px Georgia, serif; }
.axis-labels span { position: absolute; right: 0; transform: translateY(50%); white-space: nowrap; }
.chart-grid, .chart-bars { position: absolute; inset: 0; }
.chart-grid i { width: 100%; height: 1px; background: #d3bce1a1; position: absolute; }
.chart-bars { display: flex; }

.chart-tooltip {
  position: absolute;
  top: -34px;
  left: 0;
  border-radius: 12px;
  padding: 5px 11px;
  background: #ffd1ce;
  color: #73354a;
  font: 600 13px/1.1 Georgia, serif;
}

.day-column {
  position: relative;
  min-width: 0;
  height: 100%;
  flex: 1;
  display: flex;
  align-items: end;
  justify-content: center;
  border: 0;
  padding: 0;
  background: transparent;
  color: #846293;
  cursor: pointer;
  border-radius: 7px;
}

.day-fill {
  display: block;
  width: 76%;
  min-height: 3px;
  border-radius: 10px 10px 2px 2px;
  background: linear-gradient(#be9bea, #e7d2fa);
}
.day-column.is-selected .day-fill { background: linear-gradient(#ff9395, #ffd8da); }
.day-column:focus-visible { outline: 2px solid #6f4090; outline-offset: 1px; }
.day-column small { position: absolute; top: calc(100% + 6px); font: 12px Georgia, serif; }
.is-selected small { color: #942f45; font-weight: bold; }

.stat-total {
  margin: 18px 0 8px;
  display: flex;
  align-items: baseline;
  justify-content: space-evenly;
  flex-wrap: wrap;
  gap: 6px 12px;
  padding: clamp(15px, 3.2vw, 34px) 12px;
  border: 1px solid #fffc;
  border-radius: 24px;
  background: linear-gradient(150deg, #fff6f1, #f2e3fa);
  font: bold clamp(14px, 2.3vw, 25px)/1.1 Georgia, serif;
}

.stat-total span { white-space: nowrap; }
.stat-total b { font-size: clamp(26px, 5.2vw, 55px); }

.stat-calendar {
  position: relative;
  display: table;
  margin: 0 auto -2.35em;
  transform: rotate(-4deg);
  padding: .55em 1.5em;
  border: 1px solid #fff9;
  border-radius: 100px;
  background: linear-gradient(155deg, #ff9a94, #f35351);
  color: white;
  text-decoration: none;
  font: bold clamp(19px, 3vw, 30px)/1.1 Georgia, serif;
  box-shadow: 0 8px 18px #f8898638;
}
</style>
