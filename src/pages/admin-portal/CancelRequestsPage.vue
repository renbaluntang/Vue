<template>
  <div class="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 space-y-5">
    <p class="max-w-2xl text-sm text-slate-600">
      Teachers can't cancel a class themselves. When one asks, the request lands here and in the Emails log.
      Approving cancels the class and refunds the student in full; declining keeps it booked. The teacher is emailed either way.
    </p>

    <div class="flex rounded-xl bg-slate-100 p-1 text-xs font-bold w-fit" role="group" aria-label="Filter by status">
      <button
        v-for="f in FILTERS"
        :key="f.value"
        type="button"
        @click="filter = f.value"
        class="rounded-lg px-3 py-1.5 transition"
        :class="filter === f.value ? 'bg-white text-brighture-ink shadow-sm' : 'text-slate-500 hover:text-slate-800'"
      >
        {{ f.label }}
        <span class="ml-0.5 text-[10px] text-slate-400">{{ countFor(f.value) }}</span>
      </button>
    </div>

    <div v-if="!rows.length" class="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <i class="fa-regular fa-calendar-xmark text-3xl text-slate-300" aria-hidden="true"></i>
      <p class="mt-3 text-sm font-bold text-slate-700">
        {{ filter === 'pending' ? 'No requests waiting' : 'No requests here' }}
      </p>
      <p class="mx-auto mt-1 max-w-md text-xs text-slate-500">
        A teacher sends one from a class's details in the teacher portal ("Request cancellation").
      </p>
    </div>

    <ul v-else class="m-0 list-none space-y-3 p-0">
      <li
        v-for="row in rows"
        :key="row.id"
        class="rounded-2xl border bg-white p-4 shadow-sm sm:p-5"
        :class="row.status === 'pending' ? 'border-amber-200' : 'border-slate-200'"
      >
        <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div class="flex min-w-0 items-start gap-3">
            <img :src="row.teacher.photo" :alt="row.teacher.name" class="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-slate-200" />
            <div class="min-w-0">
              <p class="m-0 text-sm font-bold text-slate-900">
                {{ row.teacher.name }}
                <span class="font-medium text-slate-500">asked to cancel a class with</span>
                {{ row.studentName }}
              </p>
              <div class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                <span class="inline-flex items-center gap-1.5">
                  <i class="fa-regular fa-clock text-slate-400" aria-hidden="true"></i>{{ stamp(row.lesson?.start) }}
                </span>
                <span v-if="row.lesson" class="inline-flex min-w-0 items-center"><SubjectCode :subject="row.lesson.subject" size="sm" /></span>
                <span v-if="row.lesson?.points" class="text-slate-500">{{ row.lesson.points }} pts</span>
              </div>
            </div>
          </div>
          <span class="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full px-2.5 py-1 text-[11px] font-black ring-1" :class="STATUS[row.status].chip">
            <i :class="STATUS[row.status].icon" aria-hidden="true"></i>{{ STATUS[row.status].label }}
          </span>
        </div>

        <div class="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
          <p class="m-0"><span class="font-bold">Reason:</span> {{ row.reason }}</p>
          <p v-if="row.note" class="m-0 mt-1 whitespace-pre-line text-slate-600">“{{ row.note }}”</p>
          <p class="m-0 mt-1.5 text-[11px] text-slate-400">Requested {{ stamp(row.requestedAt) }}</p>
        </div>

        <!-- Decided -->
        <p v-if="row.status !== 'pending'" class="m-0 mt-3 text-xs text-slate-500">
          {{ row.status === 'approved' ? 'Approved' : 'Declined' }} {{ stamp(row.decidedAt) }}<template v-if="row.adminNote"> · Note to teacher: “{{ row.adminNote }}”</template>
        </p>

        <!-- Pending: why it can't be approved any more, if so -->
        <p
          v-else-if="!row.canApprove"
          class="m-0 mt-3 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600"
        >
          <i class="fa-solid fa-circle-info text-slate-400" aria-hidden="true"></i>
          {{ row.lesson?.status === 'booked' ? 'This class has already started, so it can no longer be cancelled.' : 'This class is no longer booked.' }}
          Close the request to tell the teacher.
        </p>

        <!-- Pending: actions. Each asks once more in place, with room for a
             note to the teacher, rather than acting on the first click. -->
        <div v-if="row.status === 'pending'" class="mt-3">
          <div v-if="deciding?.id !== row.id" class="flex flex-wrap gap-2">
            <button
              v-if="row.canApprove"
              type="button"
              @click="startDecision(row.id, 'approve')"
              class="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-rose-700"
            >
              <i class="fa-solid fa-check" aria-hidden="true"></i> Approve and cancel class
            </button>
            <button
              type="button"
              @click="startDecision(row.id, 'decline')"
              class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <i class="fa-solid fa-xmark" aria-hidden="true"></i> {{ row.canApprove ? 'Decline' : 'Close request' }}
            </button>
          </div>

          <form
            v-else
            @submit.prevent="confirmDecision(row)"
            class="space-y-2.5 rounded-xl border p-3 text-xs"
            :class="deciding.mode === 'approve' ? 'border-rose-200 bg-rose-50/60' : 'border-slate-200 bg-slate-50'"
          >
            <p class="m-0 font-bold" :class="deciding.mode === 'approve' ? 'text-rose-900' : 'text-slate-800'">
              <template v-if="deciding.mode === 'approve'">
                Cancel this class? {{ row.studentName }} is emailed and gets {{ row.lesson?.points ? `all ${row.lesson.points} points` : 'their lesson' }} back.
              </template>
              <template v-else>
                {{ row.canApprove ? 'Decline the request? The class stays booked.' : 'Close the request?' }}
              </template>
            </p>
            <label class="block">
              <span class="mb-1 block font-bold text-slate-700">Note to {{ row.teacher.name }} <span class="font-medium text-slate-400">(optional, sent in the email)</span></span>
              <textarea
                v-model="deciding.note"
                rows="2"
                maxlength="500"
                class="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-800 focus:border-brighture-gold focus:outline-none focus:ring-2 focus:ring-brighture-gold/40"
              ></textarea>
            </label>
            <div class="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                @click="deciding = null"
                class="rounded-lg px-3 py-1.5 font-bold text-slate-600 transition hover:bg-white"
              >
                Back
              </button>
              <button
                type="submit"
                class="rounded-lg px-3.5 py-1.5 font-bold text-white transition"
                :class="deciding.mode === 'approve' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-slate-900 hover:bg-slate-800'"
              >
                {{ deciding.mode === 'approve' ? 'Cancel class and refund' : row.canApprove ? 'Decline request' : 'Close request' }}
              </button>
            </div>
          </form>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useSchoolStore } from '@/stores/useSchoolStore';
import { minutesUntil } from '@/lib/schoolTime';
import SubjectCode from '@/components/SubjectCode.vue';
import { stamp, showToast } from './adminUi';

const school = useSchoolStore();

const FILTERS = [
  { value: 'pending', label: 'Waiting' },
  { value: 'approved', label: 'Approved' },
  { value: 'declined', label: 'Declined' },
  { value: 'all', label: 'All' },
];
const STATUS = {
  pending: { label: 'Waiting', icon: 'fa-solid fa-hourglass-half', chip: 'bg-amber-50 text-amber-800 ring-amber-200' },
  approved: { label: 'Cancelled', icon: 'fa-solid fa-check', chip: 'bg-rose-50 text-rose-700 ring-rose-200' },
  declined: { label: 'Declined', icon: 'fa-solid fa-xmark', chip: 'bg-slate-100 text-slate-600 ring-slate-200' },
};

const filter = ref('pending');
const countFor = (value) => (value === 'all'
  ? school.cancelRequests.length
  : school.cancelRequests.filter((r) => r.status === value).length);

// Waiting requests soonest class first, since those are the urgent ones;
// decided ones newest decision first.
const rows = computed(() => {
  const now = school.now;
  return school.cancelRequests
    .filter((r) => filter.value === 'all' || r.status === filter.value)
    .map((r) => {
      const lesson = school.findLesson(r.lessonId) ?? null;
      return {
        ...r,
        lesson,
        teacher: school.teacher(r.teacherId),
        studentName: school.student(r.studentId).name,
        canApprove: lesson?.status === 'booked' && minutesUntil(lesson.start, now) > 0,
      };
    })
    .sort((a, b) => (a.status === 'pending' && b.status === 'pending'
      ? (a.lesson?.start ?? '').localeCompare(b.lesson?.start ?? '')
      : (b.decidedAt ?? b.requestedAt ?? '').localeCompare(a.decidedAt ?? a.requestedAt ?? '')));
});

/** The request whose decision is being confirmed: { id, mode, note }. */
const deciding = ref(null);
const startDecision = (id, mode) => { deciding.value = { id, mode, note: '' }; };

const confirmDecision = (row) => {
  const { mode, note } = deciding.value;
  const done = mode === 'approve'
    ? school.approveCancelRequest(row.id, note)
    : school.declineCancelRequest(row.id, note);
  deciding.value = null;
  if (!done) {
    showToast('That request changed in the meantime. Please check it again.', 'error');
    return;
  }
  showToast(mode === 'approve'
    ? `Class cancelled. ${row.studentName} and ${row.teacher.name} were emailed.`
    : `Request ${row.canApprove ? 'declined' : 'closed'}. ${row.teacher.name} was emailed.`);
};
</script>
