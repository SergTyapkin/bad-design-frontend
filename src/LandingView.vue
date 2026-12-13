<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import HeroBanner from './HeroBanner.vue'

const reviews = [
  {
    name: 'Мария, 28 лет',
    quote: 'Наконец-то я откладываю дела с удовольствием!',
    portrait: '/art/reviewer.webp',
  },
  {
    name: 'Антон, 31 год',
    quote: 'Планировал начать бегать. Зато теперь знаю, сколько именно не бегаю.',
    initials: 'А',
  },
  {
    name: 'Лера, 24 года',
    quote: 'До сдачи диплома три дня. Один из них уже красиво оформлен.',
    initials: 'Л',
  },
]

const reviewIndex = ref(0)
const dialog = ref(null)
const proButton = ref(null)
const pointerInside = ref(false)
const focusInside = ref(false)
let carouselTimer
let touchStart

function showReview(offset) {
  reviewIndex.value = (reviewIndex.value + reviews.length + offset) % reviews.length
}

function startCarousel() {
  carouselTimer = window.setInterval(() => {
    if (document.hidden || dialog.value?.open || pointerInside.value || focusInside.value) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    showReview(1)
  }, 7200)
}

function swipeReview(event) {
  if (touchStart === undefined) return
  const distance = event.changedTouches[0].clientX - touchStart
  touchStart = undefined
  if (Math.abs(distance) > 45) showReview(distance < 0 ? 1 : -1)
}

function openPro() {
  dialog.value?.showModal()
}

function closePro() {
  dialog.value?.close()
}

async function restoreFocus() {
  await nextTick()
  proButton.value?.focus({ preventScroll: true })
}

onMounted(startCarousel)
onBeforeUnmount(() => window.clearInterval(carouselTimer))
</script>

<template>
  <div class="landing">
    <HeroBanner title="Отложи красиво">
      <template #actions>
        <a class="calendar-pill hero-primary" href="#/calendar">В календарь <span aria-hidden="true">❯</span></a>
        <a class="calendar-pill hero-tag" href="#/calendar">В календарь <span aria-hidden="true">❯</span></a>
        <a class="calendar-pill hero-sticker" href="#/calendar">В календарь <span aria-hidden="true">❯</span></a>
      </template>
    </HeroBanner>

    <div class="landing-content">
      <div class="fact-band">
        <span class="fact-icon" aria-hidden="true">
          <svg width="32" height="38" viewBox="0 0 32 38" fill="none">
            <path d="M5 4h22v3c0 5-6 7-10 12 4 5 10 7 10 12v3H5v-3c0-5 6-7 10-12C11 14 5 12 5 7V4Z" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>
            <path d="M9 29c1-3 5-4 7-7 2 3 6 4 7 7H9Z" fill="currentColor" opacity=".6"/>
          </svg>
        </span>
        <strong>92%</strong>
        <span>пользователей успешно откладывают дела на потом</span>
      </div>

      <p class="slogan">никакого цирка с конями. Всё просто</p>

      <div class="landing-cards">
        <div class="pro-card">
          <button ref="proButton" class="pro-open" type="button" aria-haspopup="dialog" @click="openPro">
            <img class="pro-image" src="/art/palms.webp" alt="" width="160" height="160">
            <span class="pro-copy">
              <span class="ad-label">Реклама</span>
              <strong>Прокрастинация<br>PRO</strong>
              <span class="pro-caption">Откладывай ещё эффективнее</span>
            </span>
          </button>
          <a class="calendar-pill ad-sticker" href="#/calendar">В календарь <span aria-hidden="true">❯</span></a>
        </div>

        <section
          class="review-card"
          aria-label="Отзывы"
          aria-roledescription="карусель"
          @mouseenter="pointerInside = true"
          @mouseleave="pointerInside = false"
          @focusin="focusInside = true"
          @focusout="focusInside = $event.currentTarget.contains($event.relatedTarget)"
          @touchstart.passive="touchStart = $event.touches[0].clientX"
          @touchend.passive="swipeReview"
          @keydown.left.prevent="showReview(-1)"
          @keydown.right.prevent="showReview(1)"
        >
          <Transition name="review-fade" mode="out-in">
            <figure :key="reviewIndex" class="review">
              <img v-if="reviews[reviewIndex].portrait" class="portrait" :src="reviews[reviewIndex].portrait" alt="">
              <span v-else class="portrait monogram" aria-hidden="true">{{ reviews[reviewIndex].initials }}</span>
              <blockquote>«{{ reviews[reviewIndex].quote }}»</blockquote>
              <figcaption>{{ reviews[reviewIndex].name }}</figcaption>
            </figure>
          </Transition>
          <div class="review-controls">
            <button type="button" aria-label="Предыдущий отзыв" @click="showReview(-1)">‹</button>
            <span aria-hidden="true" v-for="(_, index) in reviews" :key="index" :class="{ selected: index === reviewIndex }"></span>
            <button type="button" aria-label="Следующий отзыв" @click="showReview(1)">›</button>
          </div>
        </section>
      </div>

      <a class="calendar-pill final-cta" href="#/calendar">В календарь <span aria-hidden="true">❯</span></a>
    </div>

    <dialog ref="dialog" class="pro-dialog" aria-labelledby="pro-heading" @click.self="closePro" @close="restoreFocus">
      <div class="dialog-body">
        <button class="dialog-close" type="button" aria-label="Закрыть" @click="closePro">×</button>
        <img src="/art/palms.webp" class="dialog-palms" alt="">
        <h2 id="pro-heading">Прокрастинация PRO</h2>
        <p>Премиальная подписка для тех, кому пора в отпуск. Главное преимущество — оформление тоже можно отложить.</p>
        <button class="dialog-action" type="button" @click="closePro">Оформлю потом</button>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.landing {
  --landing-ink: #32174f;
  --landing-muted: #80688c;
  --landing-serif: 'PT Serif', Georgia, 'Times New Roman', serif;
  color: var(--landing-ink);
}
.calendar-pill, .dialog-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .45em;
  padding: .5em 1.15em .56em;
  border: 1px solid rgba(255,255,255,.55);
  border-radius: 100px;
  background: linear-gradient(160deg, #ff9688, #fc6c65 52%, #ea5653);
  box-shadow: inset 0 2px 2px #ffffff42, 0 10px 24px #c9607933;
  color: white;
  font: 700 clamp(19px, 4.7vw, 31px)/1.07 var(--landing-serif);
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
}
.calendar-pill {
  animation: rock var(--period, 4s) ease-in-out infinite alternate;
  transform-origin: 50% 65%;
}
.calendar-pill > span { font: 500 .65em/1 sans-serif; }
.hero-primary, .hero-tag, .hero-sticker {
  position: absolute;
  z-index: 4;
}
.hero-primary {
  left: 5.2%;
  top: 54%;
}
.hero-tag {
  --tilt: -7deg;
  --period: 3.2s;
  right: 2.5%;
  top: 66%;
  background: linear-gradient(145deg, #ffe9db, #ffe1d8);
  color: #65465f;
  font-size: clamp(14px, 3.1vw, 21px);
}
.hero-sticker {
  --tilt: 8deg;
  --period: 4.8s;
  bottom: 3%;
  left: 29%;
  font-size: clamp(16px, 3.9vw, 26px);
}
@keyframes rock {
  from { transform: rotate(calc(var(--tilt, 0deg) - 2deg)); }
  to { transform: rotate(calc(var(--tilt, 0deg) + 2deg)); }
}
.landing-content {
  width: min(84%, 980px);
  margin: 0 auto;
  padding: clamp(14px, 2.5vw, 32px) 0 clamp(36px, 7vw, 72px);
  text-align: center;
}
.fact-band {
  display: flex;
  position: relative;
  align-items: center;
  justify-content: center;
  gap: clamp(12px, 3vw, 27px);
  max-width: 720px;
  margin-inline: auto;
  padding: 14px clamp(12px, 4vw, 38px);
  border-radius: 40px;
  background: linear-gradient(110deg, #e6d3fcba, #fff4f5c2 48%, #e8d6fabd);
  box-shadow: inset 0 1px 3px #ffffffb3;
  text-align: left;
}
.fact-icon {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: clamp(35px, 8.5vw, 59px);
  aspect-ratio: 1;
  border-radius: 22%;
  background: #fff8fcb8;
  color: #8d68ac;
}
.fact-icon svg {
  width: 58%;
  height: auto;
}
.fact-band strong { font: 700 clamp(34px, 8vw, 65px)/1 var(--landing-serif); }
.fact-band > :last-child {
  max-width: 260px;
  font-size: clamp(13px, 2.8vw, 20px);
  line-height: 1.23;
}
.slogan {
  margin: clamp(20px, 4vw, 36px) 0;
  font: italic 500 clamp(17px, 3.9vw, 28px)/1.25 var(--landing-serif);
}
.landing-cards {
  display: grid;
  gap: 30px;
  text-align: left;
}
.pro-card, .review-card {
  position: relative;
  border: 1px solid #fff9f9b5;
  border-radius: clamp(22px, 4vw, 32px);
  box-shadow: 0 10px 25px #9372a91c;
}
.pro-card { background: linear-gradient(135deg, #fff9f3f5, #fff2ecdf); }
.pro-open {
  display: grid;
  grid-template-columns: minmax(70px, 29%) 1fr;
  gap: clamp(12px, 3vw, 29px);
  width: 100%;
  align-items: center;
  padding: clamp(12px, 2.7vw, 24px);
  border: 0;
  border-radius: inherit;
  color: inherit;
  background: transparent;
  text-align: left;
  cursor: pointer;
}
.pro-image {
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  border-radius: 19%;
  object-fit: cover;
}
.pro-copy {
  display: block;
  min-width: 0;
  padding-block: 4px 14px;
}
.ad-label {
  position: absolute;
  right: 10px;
  top: 9px;
  color: #8b373e;
  background: #ffe3d9;
  padding: 3px 7px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 600;
}
.pro-copy strong {
  display: block;
  font: 700 clamp(17px, 3.8vw, 30px)/1.03 var(--landing-serif);
}
.pro-caption {
  display: block;
  margin-top: 5px;
  max-width: 16ch;
  font-size: clamp(13px, 2.8vw, 18px);
  line-height: 1.17;
  color: var(--landing-muted);
}
.ad-sticker {
  --tilt: -7deg;
  --period: 3.6s;
  position: absolute;
  right: -1.5%;
  bottom: -9px;
  font-size: clamp(16px, 3.8vw, 24px);
}
.review-card {
  display: flex;
  align-items: center;
  min-height: 108px;
  box-sizing: border-box;
  padding: 15px 20px 30px 13px;
  background: linear-gradient(120deg, #f8edfac9, #efe2f8bd);
}
.review {
  display: grid;
  align-items: center;
  grid-template-columns: clamp(43px, 14vw, 88px) 1fr;
  column-gap: clamp(13px, 3vw, 22px);
  margin: 0;
}
.portrait {
  grid-row: span 2;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 50%;
  object-fit: cover;
}
.monogram {
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #f0c3b9, #c2a8de);
  font: italic bold 26px var(--landing-serif);
}
.review blockquote {
  align-self: end;
  margin: 0;
  font: italic 500 clamp(16px, 3.7vw, 24px)/1.23 var(--landing-serif);
}
.review figcaption {
  align-self: start;
  margin-top: 4px;
  color: var(--landing-muted);
  font: 13px/1.3 sans-serif;
}
.review-controls {
  position: absolute;
  right: 13px;
  bottom: 2px;
  display: flex;
  align-items: center;
  gap: 4px;
}
.review-controls button, .dialog-close {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--landing-ink);
  font: 22px/1 Georgia, serif;
  cursor: pointer;
}
.review-controls span {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #c8b7d2;
}
.review-controls .selected { background: #835395; }
.review-fade-enter-active, .review-fade-leave-active { transition: opacity .16s; }
.review-fade-enter-from, .review-fade-leave-to { opacity: 0; }
.final-cta {
  margin-top: clamp(26px, 5vw, 44px);
  padding-inline: 1.8em;
  --period: 5s;
}
.pro-dialog {
  width: min(88vw, 410px);
  box-sizing: border-box;
  padding: 0;
  border: 1px solid #fff;
  border-radius: 29px;
  overflow: auto;
  color: var(--landing-ink);
  background: linear-gradient(145deg, #fff8ef, #f3e7fb);
  box-shadow: 0 20px 90px #3e25584d;
}
.pro-dialog::backdrop {
  background: #38204469;
  backdrop-filter: blur(7px);
}
.dialog-body {
  padding: 34px 27px 28px;
  text-align: center;
}
.dialog-close {
  position: absolute;
  top: 12px;
  right: 13px;
  border-radius: 50%;
  background: #fff9;
}
.dialog-palms {
  width: 84px;
  border-radius: 24px;
}
.dialog-body h2 {
  margin: 16px 0 8px;
  font: 700 29px/1.12 var(--landing-serif);
}
.dialog-body p {
  margin: 0 auto 20px;
  font-size: 16px;
  line-height: 1.45;
  color: #6d5576;
}
.dialog-action { font-size: 19px; }
@media (min-width: 760px) {
  .landing-cards {
    grid-template-columns: 1fr 1fr;
    gap: 26px;
  }
  .review-card { padding: 18px 22px 26px; }
  .pro-copy { padding-top: 11px; }
  .hero-primary { top: 57%; }
}
@media (max-width: 370px) {
  .landing-content { width: 90%; }
  .pro-copy { padding-top: 13px; }
}
@media (prefers-reduced-motion: reduce) {
  .calendar-pill {
    animation: none;
    transform: rotate(var(--tilt, 0deg));
  }
  .review-fade-enter-active, .review-fade-leave-active { transition: none; }
}
</style>
