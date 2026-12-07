<template>
  <!-- "Complete your profile": the first screen a new student sees after
       verifying their email. Sign-up asked only for an email and password, so
       this is where the name is asked, once, together with what the teacher
       should call them and the settings their lessons depend on. It stands
       outside the portal layout on purpose: there is nothing to navigate to
       until it is done (the router sends every other page here). -->
  <div class="min-h-screen bg-[#f8fafc] px-4 py-8 font-sans text-slate-800 antialiased supports-[min-height:100dvh]:min-h-[100dvh] sm:py-12">
    <div class="mx-auto w-full max-w-xl">
      <img :src="brightureLogo" alt="Brighture" class="mx-auto h-9 w-auto" />

      <!-- Where they are in getting started, so the form reads as one short
           step before the trial lesson rather than paperwork. -->
      <ol class="m-0 mt-6 flex list-none items-center justify-center gap-2 p-0 text-[11px] font-bold" aria-label="Getting started">
        <li v-for="(step, i) in STEPS" :key="step" class="flex items-center gap-2">
          <span
            class="flex items-center gap-1.5 whitespace-nowrap"
            :class="i < 1 ? 'text-emerald-700' : i === 1 ? 'text-slate-900' : 'text-slate-400'"
            :aria-current="i === 1 ? 'step' : null"
          >
            <span
              class="flex h-5 w-5 items-center justify-center rounded-full text-[10px]"
              :class="i < 1 ? 'bg-emerald-100' : i === 1 ? 'bg-brighture-gold text-brighture-ink' : 'bg-slate-200 text-slate-500'"
            >
              <i v-if="i < 1" class="fa-solid fa-check" aria-hidden="true"></i>
              <template v-else>{{ i + 1 }}</template>
            </span>
            {{ step }}
          </span>
          <span v-if="i < STEPS.length - 1" class="h-px w-5 bg-slate-300 sm:w-8" aria-hidden="true"></span>
        </li>
      </ol>

      <form
        class="mt-6 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-8"
        novalidate
        @submit.prevent="submit"
      >
        <h1 class="m-0 text-2xl font-black tracking-tight text-slate-900">Complete your profile</h1>
        <p class="m-0 mt-1 text-sm text-slate-500">
          A few details so your teacher knows who they are meeting. You can change any of them later on your Profile page.
        </p>

        <!-- Name, as it appears on an ID: kanji, kana or English all work. -->
        <fieldset class="m-0 mt-6 border-0 p-0">
          <legend class="mb-2 text-xs font-bold uppercase tracking-wider text-slate-700">Your name</legend>
          <div class="grid gap-3 sm:grid-cols-2">
            <div>
              <label for="setup-last" class="mb-1 block text-[11px] font-semibold text-slate-500">Last name</label>
              <input
                id="setup-last"
                ref="firstField"
                v-model.trim="form.lastName"
                type="text"
                autocomplete="family-name"
                :aria-invalid="errors.lastName ? 'true' : null"
                :aria-describedby="errors.lastName ? 'setup-last-error' : null"
                :class="[FIELD, errors.lastName ? FIELD_BAD : FIELD_OK]"
                @input="errors.lastName = ''"
              />
              <p v-if="errors.lastName" id="setup-last-error" class="m-0 mt-1 text-[11px] font-semibold text-rose-600">{{ errors.lastName }}</p>
            </div>
            <div>
              <label for="setup-first" class="mb-1 block text-[11px] font-semibold text-slate-500">First name</label>
              <input
                id="setup-first"
                v-model.trim="form.firstName"
                type="text"
                autocomplete="given-name"
                :aria-invalid="errors.firstName ? 'true' : null"
                :aria-describedby="errors.firstName ? 'setup-first-error' : null"
                :class="[FIELD, errors.firstName ? FIELD_BAD : FIELD_OK]"
                @input="errors.firstName = ''"
              />
              <p v-if="errors.firstName" id="setup-first-error" class="m-0 mt-1 text-[11px] font-semibold text-rose-600">{{ errors.firstName }}</p>
            </div>
          </div>
          <p class="m-0 mt-1.5 text-[11px] text-slate-400">In Japanese or English, as on your ID. Only the school office sees this.</p>
        </fieldset>

        <!-- The name teachers use. English letters only, since teachers read
             and say it in class. -->
        <div class="mt-5">
          <label for="setup-call" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-700">What should your teacher call you?</label>
          <input
            id="setup-call"
            v-model.trim="form.romaji"
            type="text"
            autocomplete="nickname"
            placeholder="e.g. Taro"
            :aria-invalid="errors.romaji ? 'true' : null"
            aria-describedby="setup-call-hint"
            :class="[FIELD, errors.romaji ? FIELD_BAD : FIELD_OK]"
            @input="errors.romaji = ''"
          />
          <p v-if="errors.romaji" class="m-0 mt-1 text-[11px] font-semibold text-rose-600">{{ errors.romaji }}</p>
          <p id="setup-call-hint" class="m-0 mt-1 text-[11px] text-slate-400">In English letters. This is the name your teachers see and say in class.</p>
        </div>

        <!-- Why they are learning, as choice cards: one tap, and it tells the
             teacher what to plan the first lesson around. -->
        <fieldset class="m-0 mt-6 border-0 p-0">
          <legend class="mb-2 text-xs font-bold uppercase tracking-wider text-slate-700">Why are you learning English?</legend>
          <div class="grid gap-2 sm:grid-cols-2" role="radiogroup" :aria-invalid="errors.learningObjective ? 'true' : null">
            <label
              v-for="obj in LEARNING_OBJECTIVES"
              :key="obj.value"
              class="flex cursor-pointer items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-sm font-semibold transition"
              :class="form.learningObjective === obj.value
                ? 'border-brighture-gold bg-brighture-cream text-brighture-ink'
                : 'border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'"
            >
              <input
                v-model="form.learningObjective"
                type="radio"
                name="setup-objective"
                :value="obj.value"
                class="h-4 w-4 accent-[#8A6600]"
                @change="errors.learningObjective = ''"
              />
              {{ obj.label }}
            </label>
          </div>
          <p v-if="errors.learningObjective" class="m-0 mt-1 text-[11px] font-semibold text-rose-600">{{ errors.learningObjective }}</p>
        </fieldset>

        <div class="mt-5">
          <label for="setup-goal" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-700">
            Anything specific? <span class="font-medium normal-case tracking-normal text-slate-400">(optional)</span>
          </label>
          <input
            id="setup-goal"
            v-model.trim="form.targetGoal"
            type="text"
            maxlength="120"
            placeholder="e.g. Business meetings, IELTS 7.0, travel to the US"
            :class="[FIELD, FIELD_OK]"
          />
        </div>

        <div class="mt-5">
          <label for="setup-zone" class="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-700">Your time zone</label>
          <div class="relative">
            <select
              id="setup-zone"
              v-model="form.timezone"
              :class="[FIELD, FIELD_OK, 'cursor-pointer appearance-none pr-10']"
            >
              <option v-for="zone in TIMEZONES" :key="zone.value" :value="zone.value">{{ zone.label }}</option>
            </select>
            <i class="fa-solid fa-chevron-down pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-400" aria-hidden="true"></i>
          </div>
          <p class="m-0 mt-1 text-[11px] text-slate-400">Lesson times are shown in this time zone.</p>
        </div>

        <button
          type="submit"
          class="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brighture-gold px-5 py-3.5 text-sm font-extrabold text-brighture-ink transition hover:bg-brighture-gold-deep active:scale-[0.99]"
        >
          Save and book your free trial lesson
          <i class="fa-solid fa-arrow-right text-xs" aria-hidden="true"></i>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { nextTick, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/stores/useUserStore';
import { LEARNING_OBJECTIVES, TIMEZONES } from '@/lib/studentProfileOptions';
import brightureLogo from '@/assets/logo.png';

const user = useUserStore();
const router = useRouter();

const STEPS = ['Account', 'Your details', 'Trial lesson'];

const FIELD = 'w-full rounded-2xl border bg-slate-50/50 px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition placeholder:font-medium placeholder:text-slate-400 focus:bg-white focus:ring-4';
const FIELD_OK = 'border-slate-200 hover:border-slate-300 focus:border-brighture-gold focus:ring-brighture-gold/20';
const FIELD_BAD = 'border-rose-300 focus:border-rose-400 focus:ring-rose-200/50';

// Always starts blank: the student is new, and whatever the demo profile
// held belongs to someone else.
const form = reactive({
  lastName: '',
  firstName: '',
  romaji: '',
  learningObjective: '',
  targetGoal: '',
  timezone: 'Asia/Tokyo (JST)',
});
const errors = reactive({ lastName: '', firstName: '', romaji: '', learningObjective: '' });

const firstField = ref(null);
onMounted(() => nextTick(() => firstField.value?.focus()));

const validate = () => {
  errors.lastName = form.lastName ? '' : 'Enter your last name.';
  errors.firstName = form.firstName ? '' : 'Enter your first name.';
  errors.romaji = !form.romaji
    ? 'Tell us what your teacher should call you.'
    : /^[A-Za-z][A-Za-z .'-]*$/.test(form.romaji) ? '' : 'Use English letters only, e.g. Taro.';
  errors.learningObjective = form.learningObjective ? '' : 'Choose the one closest to your reason.';
  return !Object.values(errors).some(Boolean);
};

const submit = () => {
  if (!validate()) {
    // Take the student to the first thing to fix.
    const firstBad = ['lastName', 'firstName', 'romaji'].find((k) => errors[k]);
    const id = { lastName: 'setup-last', firstName: 'setup-first', romaji: 'setup-call' }[firstBad];
    if (id) document.getElementById(id)?.focus();
    return;
  }
  user.completeSetup({ ...form });
  router.replace('/booking');
};
</script>
