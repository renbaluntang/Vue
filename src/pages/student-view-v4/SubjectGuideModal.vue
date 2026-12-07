<template>
  <!-- What every subject is, for a student who doesn't know SF from SC yet.
       Opened from "What do these mean?" beside the subject filter, never on
       its own. Each subject can filter the teacher list straight away, so the
       guide leads to a choice rather than just explaining. Pinned near the top
       like the portal's other pop-ups. -->
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200" enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-150" leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/60 p-4 pt-6 backdrop-blur-sm sm:pt-12"
        @click.self="emit('close')"
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="subject-guide-title"
          class="flex max-h-[calc(100vh-3rem)] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl supports-[max-height:100dvh]:max-h-[calc(100dvh-3rem)]"
        >
          <div class="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <div class="min-w-0">
              <h2 id="subject-guide-title" class="m-0 text-lg font-black tracking-tight text-slate-900">What the subjects mean</h2>
              <p class="m-0 mt-0.5 text-xs text-slate-500">Pick one to see the teachers who teach it.</p>
            </div>
            <button
              ref="closeButton"
              type="button"
              @click="emit('close')"
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
              aria-label="Close"
            >
              <i class="fa-solid fa-xmark text-xs" aria-hidden="true"></i>
            </button>
          </div>

          <div class="space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
            <section v-for="cat in categories" :key="cat.id">
              <h3 class="m-0 flex items-center gap-2 text-sm font-black text-slate-900">
                <i :class="cat.icon" aria-hidden="true"></i>{{ cat.name }}
              </h3>
              <p v-if="SUBJECT_CATEGORY_BLURBS[cat.id]" class="m-0 mt-0.5 text-xs text-slate-500">{{ SUBJECT_CATEGORY_BLURBS[cat.id] }}</p>

              <ul class="m-0 mt-2.5 list-none space-y-1.5 p-0">
                <li v-for="sub in cat.subjects" :key="sub.code">
                  <button
                    type="button"
                    @click="emit('pick', sub.code)"
                    class="group flex w-full items-start gap-3 rounded-2xl border px-3 py-2.5 text-left transition"
                    :class="modelValue === sub.code
                      ? 'border-brighture-gold bg-brighture-cream'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'"
                  >
                    <span class="min-w-0 flex-1">
                      <span class="block text-sm font-bold text-slate-900"><SubjectCode :subject="sub.code" /></span>
                      <span class="mt-1 block text-xs leading-relaxed text-slate-600">{{ SUBJECT_DESCRIPTIONS[sub.code] }}</span>
                    </span>
                    <span class="mt-0.5 inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] font-bold text-slate-400 transition group-hover:text-brighture-bronze">
                      {{ teacherCount(sub.code) }}
                      <i class="fa-solid fa-arrow-right text-[9px]" aria-hidden="true"></i>
                    </span>
                  </button>
                </li>
              </ul>
            </section>
          </div>

          <!-- The way in for someone who still can't decide. Counseling is
               offered only while this student can book it. -->
          <div class="flex items-start gap-3 border-t border-slate-100 bg-slate-50 px-5 py-3.5 text-xs text-slate-600 sm:px-6">
            <i class="fa-regular fa-lightbulb mt-0.5 text-brighture-bronze" aria-hidden="true"></i>
            <p class="m-0">
              Not sure where to start? Try
              <button type="button" class="font-bold text-slate-900 underline decoration-brighture-gold decoration-2 underline-offset-2 hover:text-brighture-bronze" @click="emit('pick', '[DC]')">Daily Conversation</button><template v-if="offersCounseling">, or book a
              <button type="button" class="font-bold text-slate-900 underline decoration-brighture-gold decoration-2 underline-offset-2 hover:text-brighture-bronze" @click="emit('pick', '[CS]')">Counseling Session</button>
              and a teacher will help you choose</template>.
            </p>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import {
  SUBJECT_CATEGORIES,
  SUBJECT_CATEGORY_BLURBS,
  SUBJECT_DESCRIPTIONS,
  getSubjectInstructorCount,
} from "./constants";
import SubjectCode from "@/components/SubjectCode.vue";

const props = defineProps({
  open: { type: Boolean, default: false },
  /** The subject filter's current value, so the chosen subject is marked. */
  modelValue: { type: String, default: "ALL" },
  /** Subjects this student may not book, left out like in the filter. */
  excludeCodes: { type: Array, default: () => [] },
});
const emit = defineEmits(["close", "pick"]);

const categories = computed(() =>
  SUBJECT_CATEGORIES.map((cat) => ({
    ...cat,
    subjects: cat.subjects.filter((sub) => !props.excludeCodes.includes(sub.code)),
  })).filter((cat) => cat.subjects.length)
);
const offersCounseling = computed(() => !props.excludeCodes.includes("[CS]"));

const teacherCount = (code) => {
  const n = getSubjectInstructorCount(code);
  return `${n} ${n === 1 ? "teacher" : "teachers"}`;
};

// Escape closes it, and focus moves into it on open so keyboard users start
// inside the pop-up rather than behind it.
const closeButton = ref(null);
const onKey = (event) => { if (event.key === "Escape") emit("close"); };
watch(() => props.open, (open) => {
  if (open) {
    document.addEventListener("keydown", onKey);
    nextTick(() => closeButton.value?.focus());
  } else {
    document.removeEventListener("keydown", onKey);
  }
});
onBeforeUnmount(() => document.removeEventListener("keydown", onKey));
</script>
