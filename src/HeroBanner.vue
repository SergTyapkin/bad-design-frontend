<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
})
</script>

<template>
  <section class="hero-banner" :class="{ 'hero-landing': $slots.actions }">
    <img class="hero-photo" src="/art/hero.webp" alt="" fetchpriority="high">
    <i class="bubble bubble-pearl" aria-hidden="true"></i>
    <i class="bubble bubble-rose" aria-hidden="true"></i>
    <div class="hero-copy">
      <h1>{{ title }}</h1>
      <svg class="brush" viewBox="0 0 220 21" aria-hidden="true">
        <path d="M3 16C53 2 157 0 215 5c-19 1-49 5-70 10l42-3c-11 5-27 8-44 8l6-3-33 2c18-7 32-10 48-12-52 2-98 9-145 14Z" fill="currentColor"/>
      </svg>
      <p v-if="subtitle">{{ subtitle }}</p>
    </div>
    <slot name="actions"></slot>
  </section>
</template>

<style scoped>
.hero-banner {
  position: relative;
  isolation: isolate;
  width: min(1120px, 100%);
  min-height: clamp(245px, 32vw, 370px);
  margin: 0 auto;
  color: #331844;
}
.hero-banner.hero-landing { min-height: clamp(354px, 43vw, 492px); }
.hero-photo {
  position: absolute;
  right: 0;
  top: 0;
  z-index: -2;
  width: 87%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 46%;
  mask-image: linear-gradient(90deg, transparent, black 24%, black 97%, transparent), linear-gradient(180deg, transparent, black 7%, black 89%, transparent);
  mask-composite: intersect;
}
.hero-copy { position: relative; width: 54%; padding: clamp(32px, 6vw, 76px) 0 0 clamp(20px, 4vw, 58px); pointer-events: none; }
.hero-copy h1 { margin: 0; font: bold italic clamp(54px, 7.5vw, 100px)/.93 Georgia, 'Times New Roman', serif; letter-spacing: -.055em; text-wrap: balance; }
.hero-landing h1 { max-width: 6.3em; }
.brush { display: block; width: clamp(105px, 19vw, 215px); margin: 5px 0 10px 12%; color: #ff817d; }
.hero-copy p { display: inline-block; margin: 8px 0; padding: 8px 16px; border-radius: 40px; background: #fff7f9d9; box-shadow: 0 8px 18px #9861aa16; font: bold italic clamp(14px, 2.4vw, 24px)/1.17 Georgia, serif; }
.bubble { position: absolute; z-index: -1; border-radius: 50%; pointer-events: none; animation: drift 9s ease-in-out infinite alternate; }
.bubble-pearl { width: clamp(28px, 6vw, 76px); aspect-ratio: 1; left: 52%; top: 1%; background: radial-gradient(circle at 34% 25%, #fdfaff 3%, #d7bef5 26%, #b098d4 65%, #e8d9ff 94%); }
.bubble-rose { width: clamp(18px, 3.8vw, 45px); aspect-ratio: 1; right: 2%; top: 59%; background: radial-gradient(circle at 35% 20%, #fff8f1, #ffb9ae 35%, #e58983 70%, #fbd3d9); animation-delay: -5s; }
@keyframes drift { to { transform: translate(-12px, 14px); } }
@media (max-width: 640px) {
  .hero-banner { min-height: clamp(205px, 51vw, 294px); }
  .hero-banner.hero-landing { min-height: clamp(302px, 81vw, 445px); }
  .hero-photo { width: 98%; object-position: 59% 48%; mask-image: linear-gradient(90deg, transparent, black 21%), linear-gradient(180deg, transparent, black 8%, black 88%, transparent); }
  .hero-copy { padding-top: 35px; width: 56%; }
  .hero-copy h1 { font-size: clamp(43px, 10.1vw, 66px); }
  .hero-landing .hero-copy h1 { font-size: clamp(49px, 12.3vw, 74px); }
  .hero-copy p { padding: 6px 11px; }
}
</style>
