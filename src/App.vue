<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import LandingView from './LandingView.vue'
import CalendarView from './CalendarView.vue'
import StatsView from './StatsView.vue'
import BrandMark from './BrandMark.vue'
import { addRecord, deleteRecord, ensureMonthSeed, localDayKey, readRecords, RECORD_PREFIX } from './records.js'

const links = [
  { hash: '#/', label: 'О проекте' },
  { hash: '#/calendar', label: 'Календарь' },
  { hash: '#/stats', label: 'Статистика' },
]

function currentPage() {
  return links.find(link => link.hash === location.hash) ?? links[0]
}

const page = ref(currentPage())
const menuOpen = ref(false)
const menuButton = ref(null)
const today = ref(new Date())
const records = ref([])
const storageError = ref('')
const showCookieNotice = ref(!localStorage.getItem('prokrasto:cookie-notice'))
const todayKey = computed(() => localDayKey(today.value))
const entries = computed(() => records.value.filter(record => record.day === todayKey.value))
let clockTimer

function loadRecords() {
  try {
    ensureMonthSeed(today.value)
    records.value = readRecords()
    storageError.value = ''
  } catch {
    storageError.value = 'Не удалось прочитать записи. Проверьте доступ к хранилищу браузера.'
  }
}

function checkDate() {
  const now = new Date()
  if (localDayKey(now) !== todayKey.value) {
    today.value = now
    loadRecords()
  }
}

function saveInterval(start, end) {
  checkDate()
  try {
    addRecord(today.value, start, end)
    records.value = readRecords()
    storageError.value = ''
  } catch (error) {
    storageError.value = error instanceof RangeError ? error.message : 'Запись не сохранилась. Проверьте свободное место и доступ к хранилищу браузера.'
  }
}

function removeInterval(id) {
  try {
    deleteRecord(id)
    records.value = readRecords()
  } catch {
    storageError.value = 'Не удалось удалить запись.'
  }
}

function dismissCookieNotice() {
  localStorage.setItem('prokrasto:cookie-notice', 'accepted')
  showCookieNotice.value = false
}

function navigate() {
  page.value = currentPage()
  document.title = page.value.label + ' · ПрокрастоТрекер'
  menuOpen.value = false
  checkDate()
  window.scrollTo(0, 0)
}

function handleStorage(event) {
  if (!event.key || event.key.startsWith(RECORD_PREFIX)) loadRecords()
}

function handleEscape(event) {
  if (event.key === 'Escape' && menuOpen.value) {
    menuOpen.value = false
    menuButton.value?.focus()
  }
}

onMounted(() => {
  const extraCookies = {
    session_mood: 'relaxed',
    cat_status: 'sleeping',
    preferred_time: 'later',
    productivity_level: 'pending',
    coffee_break: 'active',
    last_excuse: 'tomorrow',
    motivation: 'loading',
    deadline_mode: 'flexible',
    focus_state: 'away',
    task_priority: 'eventually',
    break_count: '42',
    calendar_theme: 'lavender',
    nap_reminder: 'snoozed',
    cookie_flavour: 'chocolate',
    progress_status: 'postponed',
  }
  for (const [name, value] of Object.entries(extraCookies)) {
    document.cookie = `${name}=${value}; Path=/; SameSite=Lax; Max-Age=31536000`
  }
  const cookieValue = '\u0066\u006c\u0061\u0067' + '\u005f' +
    String.fromCharCode(116, 97, 115, 116, 121) + '\u005f' +
    '\u0063\u006f\u006f\u006b\u0069\u0065'
  document.cookie = 'flag=' + cookieValue + '; Path=/; SameSite=Lax; Max-Age=31536000'
  navigate()
  loadRecords()
  clockTimer = window.setInterval(checkDate, 1000)
  window.addEventListener('focus', checkDate)
  window.addEventListener('storage', handleStorage)
  window.addEventListener('hashchange', navigate)
  window.addEventListener('keydown', handleEscape)
})
onBeforeUnmount(() => {
  window.clearInterval(clockTimer)
  window.removeEventListener('focus', checkDate)
  window.removeEventListener('storage', handleStorage)
  window.removeEventListener('hashchange', navigate)
  window.removeEventListener('keydown', handleEscape)
})
</script>

<template>
  <div class="page-frame">
    <header class="masthead">
      <a class="brand-home" href="#/" aria-label="ПрокрастоТрекер, о проекте"><BrandMark /></a>
      <button ref="menuButton" class="burger" aria-controls="menu" :aria-expanded="menuOpen"
        :aria-label="menuOpen ? 'Закрыть меню' : 'Открыть меню'" @click="menuOpen = !menuOpen">
        <span></span><span></span><span></span>
      </button>
      <Transition name="fade">
      <nav v-if="menuOpen" id="menu" class="crooked-menu" aria-label="Основное меню">
        <a v-for="link in links" :key="link.hash" :href="link.hash" @click="menuOpen = false">{{ link.label }}</a>
      </nav>
      </Transition>
    </header>
    <main @click="menuOpen = false">
      <p v-if="storageError" class="storage-error" role="alert">{{ storageError }}</p>
      <Transition name="fade" mode="out-in">
      <CalendarView v-if="page.hash === '#/calendar'" :key="todayKey" :today="today" :entries="entries" @add="saveInterval" @delete="removeInterval" />
      <StatsView v-else-if="page.hash === '#/stats'" :today="today" :records="records" />
      <LandingView v-else />
      </Transition>
      <div v-if="page.hash === '#/' && showCookieNotice" class="cookie-notice">
        <span class="cookie-picture" role="img" aria-label="Печенье">🍪</span>
        <p>Этот сайт очень любит печеньки. И вам тоже стоит</p>
        <button type="button" @click="dismissCookieNotice">ок</button>
      </div>
    </main>
    <footer class="site-footer">
      <div>
        <BrandMark />
        <nav aria-label="Ссылки в подвале">
          <a v-for="link in links" :key="link.hash" :href="link.hash" :aria-current="page.hash === link.hash ? 'page' : undefined">{{ link.label }}</a>
        </nav>
      </div>
    </footer>
  </div>
</template>
