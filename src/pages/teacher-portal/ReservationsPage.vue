<template>
  <div class="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
    <!-- ================================================================= -->
    <!-- Page Header & Integrated Stats                                    -->
    <!-- ================================================================= -->
    <header class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/80 pb-5">
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2.5">
          <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Reservations
          </h1>
          <span
            v-if="teacher.nextReservation"
            class="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-blue-200/60"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-blue-600" aria-hidden="true"></span>
            Next lesson in {{ teacher.countdownLabel(teacher.nextReservation.minutesUntil) }}
          </span>
        </div>
        <p class="mt-1 text-xs sm:text-sm text-slate-500 max-w-2xl">
          All scheduled lessons booked with you, sorted chronologically with topics and meeting links.
        </p>
      </div>

      <!-- Compact Inline KPI Badges -->
      <div class="flex flex-wrap items-center gap-2 shrink-0">
        <!-- Total Booked -->
        <div class="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 shadow-2xs">
          <span class="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <i class="fa-solid fa-calendar-check text-[11px]"></i>
          </span>
          <div class="text-left leading-tight">
            <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Booked</span>
            <span class="text-xs font-black text-slate-900">{{ teacher.reservations.length }} lessons</span>
          </div>
        </div>

        <!-- Today -->
        <div class="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 shadow-2xs">
          <span class="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <i class="fa-solid fa-bolt text-[11px]"></i>
          </span>
          <div class="text-left leading-tight">
            <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Today</span>
            <span class="text-xs font-black text-emerald-700">{{ teacher.todaysReservations.length }} today</span>
          </div>
        </div>

        <!-- Count pill -->
        <span class="rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white shadow-xs">
          {{ filteredReservations.length }} of {{ teacher.reservations.length }} shown
        </span>
      </div>
    </header>

    <!-- ================================================================= -->
    <!-- Next Up Imminent Spotlight Banner (Visible on 'all' and 'today')  -->
    <!-- ================================================================= -->
    <section
      v-if="teacher.nextReservation && (activeTab === 'all' || activeTab === 'today') && !searchQuery"
      class="relative overflow-hidden rounded-3xl p-4 sm:p-5 text-white shadow-md border border-slate-800"
      style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #111827 100%);"
    >
      <div class="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-brighture-gold/15 blur-2xl"></div>

      <div class="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="flex items-start gap-4">
          <div class="relative shrink-0">
            <AppImage
              :src="teacher.nextReservation.studentPhoto"
              :alt="teacher.nextReservation.studentName"
              eager
              class="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl object-cover ring-2 ring-brighture-gold/80 shadow-md"
            />
          </div>

          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="inline-flex items-center rounded-full bg-brighture-gold px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-brighture-ink shadow-xs">
                Up Next • In {{ teacher.countdownLabel(teacher.nextReservation.minutesUntil) }}
              </span>
              <span class="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-slate-200">
                {{ teacher.localRange(teacher.nextReservation) }}
              </span>
              <span v-if="teacher.nextReservation.substitution" class="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                Sub
              </span>
            </div>

            <h2 class="mt-1.5 text-base sm:text-lg font-extrabold text-white truncate">
              {{ teacher.nextReservation.studentName }}
              <SubjectCode
                :subject="teacher.nextReservation.subject"
                size="sm"
                class="ml-1.5 text-xs font-normal text-slate-300"
              />
            </h2>

            <p class="mt-0.5 text-xs text-slate-300 truncate max-w-xl">
              <span class="text-brighture-gold font-bold">Topic:</span> {{ teacher.nextReservation.topic }}
            </p>
          </div>
        </div>

        <!-- Quick actions for Next Lesson -->
        <div class="flex shrink-0 items-center gap-2 pt-2 md:pt-0 border-t border-slate-700/60 md:border-t-0">
          <a
            v-if="teacher.nextReservation.meetLink"
            :href="teacher.nextReservation.meetLink"
            target="_blank"
            rel="noopener"
            class="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2.5 text-xs font-black text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.3)] shadow-md transition-all active:scale-95 whitespace-nowrap"
          >
            <GoogleMeetIcon size="sm" />
            <span>Join Room</span>
          </a>
          <button
            type="button"
            @click="selectedStudent = teacher.nextReservation"
            class="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 px-3.5 py-2.5 text-xs font-bold text-white transition active:scale-95 whitespace-nowrap"
          >
            <i class="fa-solid fa-circle-info text-xs"></i>
            <span>Details</span>
          </button>
        </div>
      </div>
    </section>

    <!-- ================================================================= -->
    <!-- Filter, Search & View Controls Bar                                -->
    <!-- ================================================================= -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-xs">
      <!-- Search Input -->
      <div class="relative flex-1 max-w-md">
        <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"></i>
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Search student, subject, topic..."
          class="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 pl-9 pr-8 py-2 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-brighture-gold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brighture-gold/20"
        />
        <button
          v-if="searchQuery"
          type="button"
          @click="searchQuery = ''"
          class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs p-1"
          aria-label="Clear search"
        >
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>

      <!-- View Switcher & Actions -->
      <div class="flex items-center justify-between sm:justify-end gap-2">
        <!-- View mode toggle (Table / Cards / Calendar) -->
        <div class="inline-flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200/60 shadow-2xs">
          <button
            type="button"
            @click="viewMode = 'table'"
            :class="viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'"
            class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs transition cursor-pointer"
            title="Table View"
          >
            <i class="fa-solid fa-table-list text-[11px]"></i>
            <span>Table</span>
          </button>
          <button
            type="button"
            @click="viewMode = 'grid'"
            :class="viewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'"
            class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs transition cursor-pointer"
            title="Cards View"
          >
            <i class="fa-solid fa-grip text-[11px]"></i>
            <span>Cards</span>
          </button>
          <button
            type="button"
            @click="viewMode = 'calendar'"
            :class="viewMode === 'calendar' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'"
            class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs transition cursor-pointer"
            title="Calendar View"
          >
            <i class="fa-regular fa-calendar-days text-[11px]"></i>
            <span>Calendar</span>
          </button>
        </div>

        <button
          v-if="searchQuery || activeTab !== 'all'"
          type="button"
          @click="resetFilters"
          class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition active:scale-95"
        >
          <i class="fa-solid fa-rotate-left text-[10px]"></i>
          <span>Reset</span>
        </button>
      </div>
    </div>

    <!-- Category Filter Tabs. The calendar is navigated rather than filtered. -->
    <div v-if="viewMode !== 'calendar'" class="flex flex-wrap items-center gap-2">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        @click="activeTab = tab.key"
        class="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition active:scale-95"
        :class="activeTab === tab.key
          ? 'bg-slate-900 text-white shadow-sm ring-1 ring-slate-900'
          : 'border border-slate-200/90 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'"
      >
        <span>{{ tab.label }}</span>
        <span
          class="rounded-full px-1.5 py-0.2 text-[10px] font-black"
          :class="activeTab === tab.key ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'"
        >
          {{ tab.count }}
        </span>
      </button>

      <!-- The picked date reads as one more chip, because that is what it is. -->
      <button
        v-if="jumpDate"
        type="button"
        @click="activeTab = 'date'"
        class="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition active:scale-95"
        :class="activeTab === 'date'
          ? 'bg-slate-900 text-white shadow-sm ring-1 ring-slate-900'
          : 'border border-slate-200/90 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'"
      >
        <span>{{ jumpDate }}</span>
        <span
          class="cursor-pointer rounded-full px-1 text-[10px] font-black opacity-70 transition hover:opacity-100"
          :class="activeTab === 'date' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'"
          role="button"
          aria-label="Clear the date filter"
          @click.stop="clearJumpDate"
        ><i class="fa-solid fa-xmark" aria-hidden="true"></i></span>
      </button>

      <!-- Jump to a date -->
      <div class="relative ml-auto">
        <button
          type="button"
          @click="jumpOpen = !jumpOpen"
          aria-haspopup="dialog"
          :aria-expanded="jumpOpen ? 'true' : 'false'"
          class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 active:scale-95"
        >
          <i class="fa-regular fa-calendar text-[11px] text-slate-400"></i>
          <span>Jump to date</span>
        </button>

        <div v-if="jumpOpen" class="fixed inset-0 z-40" @click="jumpOpen = false"></div>

        <div
          v-if="jumpOpen"
          role="dialog"
          aria-label="Jump to a date"
          class="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl"
        >
          <div class="flex items-center justify-between">
            <button type="button" @click="shiftJumpMonth(-1)" class="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label="Previous month">
              <i class="fa-solid fa-chevron-left text-[10px]"></i>
            </button>
            <span class="text-xs font-extrabold text-slate-800">{{ jumpMonthTitle }}</span>
            <button type="button" @click="shiftJumpMonth(1)" class="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label="Next month">
              <i class="fa-solid fa-chevron-right text-[10px]"></i>
            </button>
          </div>

          <div class="mt-2 grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400">
            <span v-for="(d, i) in ['S','M','T','W','T','F','S']" :key="`h-${i}`">{{ d }}</span>
          </div>

          <div class="mt-1 grid grid-cols-7 gap-1 text-center">
            <div v-for="cell in jumpDays" :key="cell.key" class="relative py-0.5">
              <button
                type="button"
                @click="pickJumpDate(cell)"
                class="relative mx-auto flex aspect-square w-full max-w-7 items-center justify-center rounded-full text-[11px] font-semibold transition cursor-pointer"
                :class="[
                  cell.inMonth ? 'text-slate-800' : 'text-slate-300',
                  cell.isPicked ? 'bg-slate-900 text-white font-black' : '',
                  !cell.isPicked && cell.isToday ? 'ring-1 ring-blue-500 text-blue-700 font-black' : '',
                  !cell.isPicked ? 'hover:bg-slate-100' : '',
                ]"
              >
                {{ cell.dayNum }}
              </button>
              <span
                v-if="cell.hasLessons && !cell.isPicked"
                aria-hidden="true"
                class="pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-1 w-1 rounded-full bg-blue-500"
              ></span>
            </div>
          </div>

          <p class="mt-2 border-t border-slate-100 pt-2 text-[10px] text-slate-400">
            <span class="mr-1 inline-block h-1 w-1 rounded-full bg-blue-500 align-middle"></span>
            Days with lessons booked
          </p>
        </div>
      </div>
    </div>

    <!-- ================================================================= -->
    <!-- MAIN CONTENT: Calendar Timetable View (When viewMode === 'calendar')-->
    <!-- ================================================================= -->
    <div
      v-if="viewMode === 'calendar'"
      class="rounded-3xl border border-slate-200/90 bg-white shadow-xs overflow-hidden"
    >
      <!-- Calendar View Top Bar (Matches User Reference Image) -->
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-3 sm:px-6 bg-slate-50/60">
        <!-- Date Navigator -->
        <div class="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            @click="goToCalendarToday"
            class="rounded-xl border border-slate-300/80 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50 active:scale-95 transition cursor-pointer"
          >
            Today
          </button>
          <div class="relative flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-0.5 shadow-2xs">
            <button
              type="button"
              @click="shiftCalendar(-1)"
              class="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              :title="calendarPeriodType === 'day' ? 'Previous day' : 'Previous week'"
            >
              <i class="fa-solid fa-chevron-left text-xs"></i>
            </button>
            <button
              type="button"
              @click="shiftCalendar(1)"
              class="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              :title="calendarPeriodType === 'day' ? 'Next day' : 'Next week'"
            >
              <i class="fa-solid fa-chevron-right text-xs"></i>
            </button>

            <!-- The arrows walk; this lands. Same cluster, because they are
                 the same job at two distances. -->
            <span class="mx-0.5 h-4 w-px bg-slate-200" aria-hidden="true"></span>
            <button
              type="button"
              @click="calJumpOpen = !calJumpOpen"
              aria-haspopup="dialog"
              :aria-expanded="calJumpOpen ? 'true' : 'false'"
              :aria-label="calendarPeriodType === 'day' ? 'Jump to a date' : 'Jump to a week'"
              :title="calendarPeriodType === 'day' ? 'Jump to a date' : 'Jump to a week'"
              class="flex h-7 w-7 items-center justify-center rounded-lg transition cursor-pointer"
              :class="calJumpOpen ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'"
            >
              <i class="fa-regular fa-calendar text-xs"></i>
            </button>

            <div v-if="calJumpOpen" class="fixed inset-0 z-40" @click="calJumpOpen = false"></div>

            <div
              v-if="calJumpOpen"
              role="dialog"
              :aria-label="calendarPeriodType === 'day' ? 'Jump to a date' : 'Jump to a week'"
              class="absolute left-0 top-full z-50 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl"
            >
              <div class="flex items-center justify-between">
                <button type="button" @click="shiftCalJumpMonth(-1)" class="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label="Previous month">
                  <i class="fa-solid fa-chevron-left text-[10px]"></i>
                </button>
                <span class="text-xs font-extrabold text-slate-800">{{ calJumpTitle }}</span>
                <button type="button" @click="shiftCalJumpMonth(1)" class="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label="Next month">
                  <i class="fa-solid fa-chevron-right text-[10px]"></i>
                </button>
              </div>

              <div class="mt-2 grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400">
                <span v-for="(d, i) in ['S','M','T','W','T','F','S']" :key="`cj-h-${i}`">{{ d }}</span>
              </div>

              <div class="mt-1 grid grid-cols-7 gap-1 text-center">
                <div v-for="cell in calJumpDays" :key="`cj-${cell.key}`" class="relative py-0.5">
                  <button
                    type="button"
                    @click="pickCalJumpDate(cell)"
                    class="relative mx-auto flex aspect-square w-full max-w-7 items-center justify-center rounded-full text-[11px] font-semibold transition cursor-pointer"
                    :class="calJumpCellClass(cell)"
                  >
                    {{ cell.dayNum }}
                  </button>
                  <span
                    v-if="cell.hasLessons && !cell.isToday"
                    aria-hidden="true"
                    class="pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-1 w-1 rounded-full bg-blue-500"
                  ></span>
                </div>
              </div>

              <p class="mt-2 border-t border-slate-100 pt-2 text-[10px] text-slate-400">
                <span class="mr-1 inline-block h-1 w-1 rounded-full bg-blue-500 align-middle"></span>
                Days with lessons booked
              </p>
            </div>
          </div>
          <h3 class="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight ml-1">
            {{ calendarPeriodTitle }}
          </h3>
        </div>

        <!-- Right Side View Switcher Indicator & Timezone -->
        <div class="flex items-center gap-2">
          <!-- View pill (Day / Week / Month) -->
          <div class="inline-flex items-center rounded-xl bg-slate-200/80 p-0.5 text-[11px] font-bold">
            <button
              type="button"
              @click="calendarPeriodType = 'day'"
              class="rounded-lg px-2.5 py-1 transition cursor-pointer"
              :class="calendarPeriodType === 'day' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'"
            >
              DAY
            </button>
            <button
              type="button"
              @click="calendarPeriodType = 'week'"
              class="rounded-lg px-2.5 py-1 transition cursor-pointer"
              :class="calendarPeriodType === 'week' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'"
            >
              WEEK
            </button>
          </div>
        </div>
      </div>

      <!-- Calendar Grid Body -->
      <div class="overflow-x-auto">
        <div :class="calendarPeriodType === 'day' ? 'min-w-[320px]' : 'min-w-[840px]'">
          <!-- Day Column Headers -->
          <div class="grid border-b border-slate-200/90 bg-white text-center" :style="calendarGridStyle">
            <div class="flex items-center justify-center p-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-r border-slate-100">
              GMT{{ teacher.activeZoneInfo?.offset || '+08' }}
            </div>
            <div
              v-for="day in calendarDays"
              :key="day.dateKey"
              class="py-2.5 px-2 border-r border-slate-100 transition"
              :class="day.isToday ? 'bg-blue-50/50' : ''"
            >
              <p class="text-[11px] font-bold uppercase tracking-wider" :class="day.isToday ? 'text-blue-600 font-black' : 'text-slate-400'">
                {{ day.dayName }}
              </p>
              <div
                class="mx-auto mt-1 flex h-8 w-8 items-center justify-center rounded-xl text-sm font-black transition"
                :class="day.isToday ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-800 hover:bg-slate-100'"
              >
                {{ day.dayNum }}
              </div>
              <div v-if="day.reservations.length" class="mt-1">
                <span class="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-bold text-slate-700">
                  <span class="h-1.5 w-1.5 rounded-full bg-blue-600"></span>
                  {{ day.reservations.length }} {{ day.reservations.length === 1 ? 'class' : 'classes' }}
                </span>
              </div>
            </div>
          </div>

          <!-- Hourly Timetable Body -->
          <div class="relative grid max-h-[640px] overflow-y-auto custom-scrollbar bg-white" :style="calendarGridStyle">
            <!-- Hour Labels Column -->
            <div class="border-r border-slate-100 bg-slate-50/40 select-none">
              <div
                v-for="hour in calendarHours"
                :key="hour"
                class="h-[72px] relative border-b border-slate-100 text-right pr-2.5 pt-1.5"
              >
                <span class="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                  {{ hour }}
                </span>
              </div>
            </div>

            <!-- One column per day in view -->
            <div
              v-for="day in calendarDays"
              :key="`col-${day.dateKey}`"
              class="relative border-r border-slate-100 min-h-[1152px]"
              :class="day.isToday ? 'bg-blue-50/15' : ''"
            >
              <!-- Background Hour Row Guidelines -->
              <div
                v-for="hour in calendarHours"
                :key="`line-${hour}`"
                class="h-[72px] border-b border-slate-100 relative"
              >
                <!-- Half-hour dashed divider -->
                <div class="absolute top-[36px] inset-x-0 border-b border-dashed border-slate-100"></div>
              </div>

              <!-- Current time, drawn across today's column only. Spanning the
                   whole week would suggest it is this time on every day. -->
              <div
                v-if="day.dateKey === nowLine.dateKey && nowLine.top !== null"
                class="pointer-events-none absolute inset-x-0 z-[15] flex h-0 items-center"
                :style="{ top: `${nowLine.top}px` }"
                :title="`Now · ${nowLine.label} PHT`"
              >
                <!-- A zero-height row centres both on the same line; translating
                     each by half its own height moved them by different amounts. -->
                <span class="-ml-1.5 h-3 w-3 shrink-0 rounded-full bg-red-500"></span>
                <span class="h-0.5 flex-1 bg-red-500"></span>
              </div>

              <!-- Reservation Cards inside this day -->
              <div
                v-for="row in day.reservations"
                :key="row.id"
                @click="selectedStudent = row"
                class="absolute inset-x-1.5 z-10 flex flex-col justify-center gap-0.5 overflow-hidden rounded-xl border px-2 py-1.5 shadow-2xs transition-all hover:shadow-md hover:z-20 cursor-pointer group"
                :title="`${row.studentName} · ${row.topic || parseSubject(row.subject).name} · ${formatPrimaryTime(row)}`"
                :class="[
                  getSubjectCardTheme(row.subject).bg,
                  row.id === teacher.nextReservation?.id ? 'ring-2 ring-brighture-gold' : ''
                ]"
                :style="getReservationPosition(row)"
              >
                <div class="flex min-w-0 items-center gap-1.5">
                  <SubjectCode :subject="row.subject" :show-name="false" size="sm" class="shrink-0" />
                  <p class="min-w-0 flex-1 truncate text-[11px] font-extrabold leading-tight text-slate-900 group-hover:text-blue-700">
                    {{ row.studentName }}
                  </p>
                  <span v-if="row.substitution && calendarPeriodType === 'day'" class="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-400 text-[8px] font-black leading-none text-slate-900" title="Substitution">
                    S
                  </span>
                </div>

                <div class="flex min-w-0 items-center gap-1.5 text-[10px] leading-tight">
                  <AppImage
                    v-if="calendarPeriodType === 'day'"
                    :src="row.studentPhoto"
                    :alt="row.studentName"
                    class="h-4 w-4 shrink-0 rounded-full object-cover ring-1 ring-white"
                  />
                  <span class="shrink-0 font-bold text-slate-500 tabular-nums">{{ formatCardTime(row) }}</span>
                  <span v-if="row.topic && calendarPeriodType === 'day'" class="truncate font-medium text-slate-500">{{ row.topic }}</span>
                  <a
                    v-if="teacher.showsMeet(row)"
                    :href="row.meetLink"
                    target="_blank"
                    rel="noopener"
                    @click.stop
                    class="ml-auto flex h-5 w-7 shrink-0 items-center justify-center rounded-md bg-emerald-500 shadow-2xs transition hover:bg-emerald-600"
                    title="Join Meet"
                  >
                    <!-- The small icon: the regular one is as wide as a square
                         button and spilled over its edges. -->
                    <GoogleMeetIcon size="sm" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ================================================================= -->
    <!-- MAIN CONTENT: Grouped by Date (When viewMode === 'table' | 'grid')-->
    <!-- ================================================================= -->
    <div v-else-if="groupedReservations.length" class="space-y-8">
      <section
        v-for="group in groupedReservations"
        :key="group.dateKey"
        class="space-y-3"
      >
        <!-- Date Header Banner -->
        <div class="flex items-center gap-3">
          <div class="flex items-center gap-2">
            <span
              class="flex h-7 w-7 items-center justify-center rounded-xl text-xs font-black shadow-2xs"
              :class="group.isToday ? 'bg-brighture-gold text-brighture-ink' : 'bg-slate-100 text-slate-600'"
            >
              <i class="fa-regular fa-calendar"></i>
            </span>
            <h2 class="text-sm sm:text-base font-extrabold text-slate-900">
              {{ group.displayDate }}
            </h2>
          </div>

          <span
            v-if="group.isToday"
            class="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-emerald-800"
          >
            Today
          </span>
          <span
            v-else-if="group.isTomorrow"
            class="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-sky-800"
          >
            Tomorrow
          </span>

          <span class="text-xs font-bold text-slate-400">
            • {{ group.items.length }} lesson{{ group.items.length === 1 ? '' : 's' }}
          </span>

          <div class="h-px flex-1 bg-slate-200/80 ml-2"></div>
        </div>

        <!-- ============================================================= -->
        <!-- VIEW 1: Desktop Table (When viewMode === 'table')              -->
        <!-- ============================================================= -->
        <div
          v-if="viewMode === 'table'"
          class="hidden lg:block overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
        >
          <div class="overflow-x-auto">
            <table class="w-full min-w-[640px] text-sm">
              <thead class="bg-slate-50/90 text-left text-[11px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                <tr>
                  <th class="px-5 py-3.5">Time & Clock</th>
                  <th class="px-4 py-3.5">Student</th>
                  <th class="px-4 py-3.5">Subject & Topic</th>
                  <th class="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr
                  v-for="row in group.items"
                  :key="row.id"
                  class="align-middle transition-colors hover:bg-slate-50/80 group"
                  :class="row.id === teacher.nextReservation?.id ? 'bg-amber-50/30' : ''"
                >
                  <!-- Time & Clock -->
                  <td class="px-5 py-4 whitespace-nowrap">
                    <div class="flex items-start gap-2.5">
                      <div class="flex flex-col">
                        <div class="flex items-center gap-1.5">
                          <span class="font-extrabold text-slate-900 text-sm">
                            {{ formatPrimaryTime(row) }}
                          </span>
                          <span v-if="row.inProgress" class="inline-flex items-center rounded-full bg-emerald-100 px-1.5 py-0.5 align-middle text-[9px] font-black uppercase tracking-wide text-emerald-800">In progress</span>
                          <span v-if="row.cancelRequest?.status === 'pending'" class="ml-1.5 inline-flex items-center rounded-full bg-amber-100 px-1.5 py-0.5 align-middle text-[9px] font-black uppercase tracking-wide text-amber-800" title="You asked the school to cancel this class">Cancel requested</span>
                          <span
                            v-if="row.id === teacher.nextReservation?.id"
                            class="rounded-full bg-brighture-gold px-1.5 py-0.2 text-[9px] font-black text-brighture-ink shadow-2xs"
                          >
                            NEXT
                          </span>
                        </div>
                        <span class="text-[11px] font-medium text-slate-500 truncate max-w-[190px]">
                          {{ formatSecondaryTime(row) }}
                        </span>
                      </div>
                    </div>
                  </td>

                  <!-- Student Profile -->
                  <td class="px-4 py-4 whitespace-nowrap">
                    <div class="flex items-center gap-3">
                      <AppImage
                        :src="row.studentPhoto"
                        :alt="row.studentName"
                        class="h-10 w-10 shrink-0 rounded-xl object-cover ring-1 ring-slate-200"
                      />
                      <div class="min-w-0">
                        <button
                          type="button"
                          @click="selectedStudent = row"
                          class="block truncate text-sm font-extrabold text-slate-900 hover:text-brighture-bronze transition text-left"
                        >
                          {{ row.studentName }}
                        </button>
                        <div class="flex items-center gap-1.5 mt-0.5">
                          <span class="text-[10px] font-bold text-slate-400">#{{ row.studentId }}</span>
                          <span
                            class="rounded-md px-1.5 py-0.2 text-[9px] font-bold"
                            :class="row.membership === 'Trial' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'"
                          >
                            {{ row.membership }}
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>

                  <!-- Subject & Topic -->
                  <td class="px-4 py-4 max-w-xs">
                    <div class="space-y-1">
                      <div class="flex items-center gap-1.5 flex-wrap">
                        <SubjectCode :subject="row.subject" size="sm" class="text-xs font-extrabold text-slate-800" />
                        <span
                          v-if="row.substitution"
                          class="rounded-md bg-amber-100 px-1.5 py-0.2 text-[9px] font-bold text-amber-800"
                          title="Substitution Lesson"
                        >
                          Sub
                        </span>
                      </div>
                      <p v-if="row.topic" class="text-xs font-medium text-slate-600 truncate" :title="row.topic">
                        <span class="text-slate-400 font-normal">Topic:</span> {{ row.topic }}
                      </p>
                    </div>
                  </td>

                  <!-- Actions -->
                  <td class="px-5 py-4 text-right whitespace-nowrap">
                    <div class="flex items-center justify-end gap-1.5">
                      <a
                        v-if="teacher.showsMeet(row)"
                        :href="row.meetLink"
                        target="_blank"
                        rel="noopener"
                        class="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-3 py-2 text-xs font-black text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.3)] shadow-2xs transition hover:scale-105 active:scale-95"
                        title="Open Google Meet room"
                      >
                        <GoogleMeetIcon size="sm" />
                        <span>Meet</span>
                      </a>

                      <!-- Details Button -->
                      <button
                        type="button"
                        @click="selectedStudent = row"
                        class="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition active:scale-95 shadow-2xs"
                      >
                        Details
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- ============================================================= -->
        <!-- VIEW 2: Desktop Cards Grid (When viewMode === 'grid')         -->
        <!-- ============================================================= -->
        <div
          v-if="viewMode === 'grid'"
          class="hidden lg:grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
        >
          <article
            v-for="row in group.items"
            :key="row.id"
            class="flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition hover:shadow-md relative overflow-hidden"
            :class="row.id === teacher.nextReservation?.id
              ? 'border-brighture-gold ring-2 ring-brighture-gold/30'
              : 'border-slate-200/80'"
          >
            <div class="space-y-3.5">
              <!-- Top Card Header: Time & Next Beacon -->
              <div class="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div class="flex items-center gap-2">
                  <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600 text-xs">
                    <i class="fa-regular fa-clock"></i>
                  </span>
                  <div>
                    <p class="text-xs font-black text-slate-900 leading-none">
                      {{ formatPrimaryTime(row) }}
                      <span v-if="row.inProgress" class="ml-1.5 inline-flex items-center rounded-full bg-emerald-100 px-1.5 py-0.5 align-middle text-[9px] font-black uppercase tracking-wide text-emerald-800">In progress</span>
                          <span v-if="row.cancelRequest?.status === 'pending'" class="ml-1.5 inline-flex items-center rounded-full bg-amber-100 px-1.5 py-0.5 align-middle text-[9px] font-black uppercase tracking-wide text-amber-800" title="You asked the school to cancel this class">Cancel requested</span>
                    </p>
                    <p class="text-[10px] text-slate-400 mt-0.5">
                      {{ formatSecondaryTime(row) }}
                    </p>
                  </div>
                </div>

                <div class="flex items-center gap-1.5">
                  <span
                    v-if="row.id === teacher.nextReservation?.id"
                    class="rounded-full bg-brighture-gold px-2 py-0.5 text-[10px] font-black text-brighture-ink"
                  >
                    NEXT
                  </span>
                </div>
              </div>

              <!-- Student Row -->
              <div class="flex items-center gap-3">
                <AppImage
                  :src="row.studentPhoto"
                  :alt="row.studentName"
                  class="h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-slate-200"
                />
                <div class="min-w-0 flex-1">
                  <button
                    type="button"
                    @click="selectedStudent = row"
                    class="block truncate text-sm font-black text-slate-900 hover:text-brighture-bronze text-left"
                  >
                    {{ row.studentName }}
                  </button>
                  <div class="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <span class="text-[10px] font-semibold text-slate-400">#{{ row.studentId }}</span>
                    <span class="rounded-full bg-slate-100 px-2 py-0.2 text-[9px] font-bold text-slate-600">
                      {{ row.membership }}
                    </span>
                    <span v-if="row.substitution" class="rounded-full bg-amber-100 px-2 py-0.2 text-[9px] font-bold text-amber-800">
                      Sub
                    </span>
                  </div>
                </div>
              </div>

              <!-- Subject & Topic Box -->
              <div class="rounded-xl bg-slate-50/90 p-3 border border-slate-100 space-y-1">
                <div class="flex min-w-0 items-center">
                  <SubjectCode :subject="row.subject" size="sm" class="text-xs font-bold text-slate-800" />
                </div>
                <p v-if="row.topic" class="text-xs text-slate-600 font-medium line-clamp-2">
                  <strong class="text-slate-700">Topic:</strong> {{ row.topic }}
                </p>
              </div>
            </div>

            <!-- Card Actions -->
            <div class="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
              <a
                v-if="teacher.showsMeet(row)"
                :href="row.meetLink"
                target="_blank"
                rel="noopener"
                class="flex-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 py-2 px-3 text-center text-xs font-extrabold text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.3)] transition active:scale-95 shadow-2xs"
              >
                <GoogleMeetIcon size="sm" /> Join Meet
              </a>

              <button
                type="button"
                @click="selectedStudent = row"
                class="flex-1 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 py-2 px-3 text-center text-xs font-bold text-slate-700 transition active:scale-95"
              >
                Details
              </button>
            </div>
          </article>
        </div>

        <!-- ============================================================= -->
        <!-- VIEW 3: Mobile & Tablet Cards (< lg)                          -->
        <!-- ============================================================= -->
        <div class="space-y-3 lg:hidden">
          <article
            v-for="row in group.items"
            :key="row.id"
            class="rounded-2xl border bg-white p-4 shadow-xs transition"
            :class="row.id === teacher.nextReservation?.id
              ? 'border-brighture-gold ring-1 ring-brighture-gold'
              : 'border-slate-200/80'"
          >
            <!-- Card Header: Time slot + Status badge -->
            <div class="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div class="flex items-center gap-2">
                <span class="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 text-slate-600 text-[11px]">
                  <i class="fa-regular fa-clock"></i>
                </span>
                <div>
                  <span class="text-xs font-extrabold text-slate-900">
                    {{ formatPrimaryTime(row) }}
                  </span>
                  <span v-if="row.inProgress" class="ml-1.5 inline-flex items-center rounded-full bg-emerald-100 px-1.5 py-0.5 align-middle text-[9px] font-black uppercase tracking-wide text-emerald-800">In progress</span>
                          <span v-if="row.cancelRequest?.status === 'pending'" class="ml-1.5 inline-flex items-center rounded-full bg-amber-100 px-1.5 py-0.5 align-middle text-[9px] font-black uppercase tracking-wide text-amber-800" title="You asked the school to cancel this class">Cancel requested</span>
                  <span class="text-[10px] text-slate-400 ml-1.5">
                    ({{ formatSecondaryTime(row) }})
                  </span>
                </div>
              </div>

              <div class="flex items-center gap-1.5">
                <span
                  v-if="row.id === teacher.nextReservation?.id"
                  class="rounded-full bg-brighture-gold px-2 py-0.5 text-[9px] font-black text-brighture-ink"
                >
                  NEXT
                </span>
              </div>
            </div>

            <!-- Student Profile Row -->
            <div class="mt-3 flex items-start gap-3">
              <AppImage
                :src="row.studentPhoto"
                :alt="row.studentName"
                class="h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-slate-200"
              />
              <div class="min-w-0 flex-1">
                <button
                  type="button"
                  @click="selectedStudent = row"
                  class="block truncate text-sm font-extrabold text-slate-900 hover:text-brighture-bronze text-left"
                >
                  {{ row.studentName }}
                </button>
                <div class="mt-0.5 flex min-w-0 text-xs font-semibold text-slate-600">
                  <SubjectCode :subject="row.subject" size="sm" />
                </div>
                <div class="mt-1 flex flex-wrap items-center gap-1.5">
                  <span class="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-bold text-slate-600">
                    {{ row.membership }}
                  </span>
                  <span v-if="row.substitution" class="rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-bold text-amber-800">
                    Sub
                  </span>
                </div>
              </div>
            </div>

            <!-- Topic Banner -->
            <div v-if="row.topic" class="mt-3 rounded-xl bg-slate-50 p-2.5 text-xs text-slate-700">
              <span class="font-bold text-slate-900">Topic:</span> {{ row.topic }}
            </div>

            <!-- Action Buttons -->
            <div class="mt-3.5 flex gap-2">
              <a
                v-if="teacher.showsMeet(row)"
                :href="row.meetLink"
                target="_blank"
                rel="noopener"
                class="flex-1 rounded-xl border border-transparent bg-emerald-500 py-3 px-3 text-center text-xs font-extrabold text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.3)] transition hover:bg-emerald-400 active:scale-95 shadow-2xs"
              >
                <GoogleMeetIcon size="sm" /> Join Meet
              </a>

              <button
                type="button"
                @click="selectedStudent = row"
                class="flex-1 rounded-xl border border-slate-200 bg-white py-3 px-3 text-center text-xs font-bold text-slate-700 transition hover:bg-slate-50 active:scale-95"
              >
                Details
              </button>
            </div>
          </article>
        </div>
      </section>

      <!-- Reminder footer info note -->
      <div class="rounded-2xl border border-slate-200/80 bg-white p-4 text-center sm:text-left sm:flex sm:items-center sm:justify-between shadow-xs">
        <div class="flex items-center gap-2.5 text-xs text-slate-500 justify-center sm:justify-start">
          <i class="fa-solid fa-circle-info text-sky-500 text-sm"></i>
          <span>Meeting rooms become joinable 5 minutes prior to scheduled start. Google Calendar sync runs continuously.</span>
        </div>
        <a
          href="mailto:support@brighture-edu.com"
          class="mt-2 sm:mt-0 text-xs font-bold text-brighture-bronze hover:underline shrink-0"
        >
          Report missing link →
        </a>
      </div>
    </div>

    <!-- ================================================================= -->
    <!-- EMPTY STATE                                                       -->
    <!-- ================================================================= -->
    <div
      v-else
      class="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-xs space-y-3"
    >
      <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 text-2xl">
        <i class="fa-solid fa-calendar-xmark"></i>
      </div>
      <h3 class="text-base font-extrabold text-slate-800">No reservations found</h3>
      <p class="text-xs text-slate-500 max-w-sm mx-auto">
        {{ searchQuery
          ? `No upcoming lessons match your search "${searchQuery}".`
          : 'There are no upcoming lessons matching the selected filter.'
        }}
      </p>
      <div class="pt-2">
        <button
          type="button"
          @click="resetFilters"
          class="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800 active:scale-95"
        >
          <i class="fa-solid fa-rotate-left text-[10px]"></i>
          <span>Clear Filters</span>
        </button>
      </div>
    </div>

    <!-- Student Detail Modal Dialog -->
    <StudentDetailModal :student="selectedStudent" @close="selectedStudent = null" />
  </div>
</template>

<script setup>
import GoogleMeetIcon from '../../components/GoogleMeetIcon.vue';
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { partsIn, MANILA } from '@/lib/schoolTime';
import AppImage from '../../components/AppImage.vue';
import StudentDetailModal from '../../components/teacher/StudentDetailModal.vue';
import SubjectCode from '@/components/SubjectCode.vue';
import { parseSubject } from '@/pages/student-view-v4/constants';
import { useTeacherStore } from '../../stores/useTeacherStore';

const teacher = useTeacherStore();

// --- View Preferences --------------------------------------------------------
const viewMode = ref('table'); // 'table' | 'grid' | 'calendar'
const searchQuery = ref('');
const activeTab = ref('all');
const selectedStudent = ref(null);

// --- Calendar View State & Navigation ----------------------------------------
const calendarNavDate = ref(new Date());

const calendarPeriodType = ref('week'); // 'day' | 'week'

/** One column per day on show, behind a fixed gutter for the hour labels. */
const calendarGridStyle = computed(() => ({
  gridTemplateColumns: `68px repeat(${calendarDays.value.length}, minmax(0, 1fr))`,
}));

const calendarDays = computed(() => {
  const current = new Date(calendarNavDate.value);
  const dayMode = calendarPeriodType.value === 'day';

  // Both views start on the date being looked at, so today is always the
  // first column rather than wherever it falls in a Sunday-first week. The
  // days already gone this week are history; the teacher wants what is next.
  const start = new Date(current);

  const days = [];
  const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  for (let i = 0; i < (dayMode ? 1 : 7); i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);

    const year = d.getFullYear();
    const month = d.toLocaleDateString('en-US', { month: 'short' });
    const dayNum = d.getDate();
    const dateKey = `${month} ${dayNum}, ${year}`;

    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();

    // Find reservations for this day
    const dayReservations = calendarReservations.value.filter((r) => {
      const parts = r.startManila.split(' ');
      const rKey = parts.slice(0, 3).join(' ');
      return rKey === dateKey;
    });

    days.push({
      dateObj: d,
      dateKey,
      dayName: dayNames[d.getDay()],
      dayNum,
      isToday,
      reservations: dayReservations,
    });
  }
  return days;
});

const calendarPeriodTitle = computed(() => {
  const days = calendarDays.value;
  const start = days[0]?.dateObj;
  const end = days[days.length - 1]?.dateObj;
  if (!start || !end) return '';
  if (calendarPeriodType.value === 'day') {
    return start.toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
    });
  }
  const startMonth = start.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const endMonth = end.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  if (startMonth === endMonth) return startMonth;
  return `${start.toLocaleDateString('en-US', { month: 'short' })} – ${end.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`;
});

const shiftCalendar = (dir) => {
  const d = new Date(calendarNavDate.value);
  // A day view that jumped a week would skip six days the arrow implies.
  d.setDate(d.getDate() + dir * (calendarPeriodType.value === 'day' ? 1 : 7));
  calendarNavDate.value = d;
};

const goToCalendarToday = () => {
  calendarNavDate.value = new Date();
};

/* The arrows walk a week at a time; this lands on one. A month away is six
   clicks otherwise, and six clicks past an empty stretch tells you nothing
   about where the lessons are — the dots do. */
const calJumpOpen = ref(false);
const calJumpMonth = ref(new Date());

const calJumpTitle = computed(() =>
  calJumpMonth.value.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
);

const shiftCalJumpMonth = (dir) => {
  const d = new Date(calJumpMonth.value);
  d.setMonth(d.getMonth() + dir, 1);
  calJumpMonth.value = d;
};

// Opening on a stale month would make the picker argue with the header.
watch(calJumpOpen, (open) => {
  if (open) calJumpMonth.value = new Date(calendarDays.value[0]?.dateObj ?? calendarNavDate.value);
});

const calJumpDays = computed(() => {
  const anchor = calJumpMonth.value;
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const start = new Date(first);
  start.setDate(first.getDate() - first.getDay());
  const todayKey = dateKeyOf(new Date());
  const shown = calendarDays.value.map((d) => d.dateKey);

  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = dateKeyOf(d);
    return {
      key,
      dateObj: d,
      dayNum: d.getDate(),
      inMonth: d.getMonth() === anchor.getMonth(),
      isToday: key === todayKey,
      // What the board is already showing, so the picker says where you are
      // before it asks where you want to be.
      inView: shown.includes(key),
      hasLessons: teacher.reservations.some((r) => r.startManila.startsWith(`${key} `)),
    };
  });
});

/* Three states in one slot, so they are decided in one place rather than
   stacked as Tailwind classes that fight over which colour wins. */
const calJumpCellClass = (cell) => {
  if (cell.isToday) return 'bg-blue-600 text-white font-black';
  if (cell.inView) return `bg-blue-50 font-black ${cell.inMonth ? 'text-blue-900' : 'text-blue-400'}`;
  return `hover:bg-slate-100 ${cell.inMonth ? 'text-slate-800' : 'text-slate-300'}`;
};

const pickCalJumpDate = (cell) => {
  calendarNavDate.value = new Date(cell.dateObj);
  calJumpOpen.value = false;
};

const calendarHours = [
  '7 AM', '8 AM', '9 AM', '10 AM', '11 AM', '12 PM',
  '1 PM', '2 PM', '3 PM', '4 PM', '5 PM', '6 PM', '7 PM', '8 PM', '9 PM', '10 PM'
];

/* The clock the red line follows. A minute's tick is enough: at 1.2px a
   minute the line would never visibly move between finer ticks. */
const nowTick = ref(Date.now());
let nowTimer = null;
onMounted(() => { nowTimer = setInterval(() => { nowTick.value = Date.now(); }, 60_000); });
onUnmounted(() => clearInterval(nowTimer));

/** Where "now" sits on the board, in Manila time like every card on it. */
const nowLine = computed(() => {
  const p = partsIn(new Date(nowTick.value).toISOString(), MANILA);
  const d = new Date(p.year, p.month, p.day);
  const minutes = (p.hour - 7) * 60 + p.minute;
  const inRange = minutes >= 0 && minutes <= calendarHours.length * 60;
  return {
    dateKey: dateKeyOf(d),
    // Off the board before 7 AM and after 11 PM, so no line rather than one
    // pinned to an edge that would read as a time it is not.
    top: inRange ? minutes * 1.2 : null,
    label: `${p.hour % 12 || 12}:${String(p.minute).padStart(2, '0')} ${p.hour < 12 ? 'AM' : 'PM'}`,
  };
});

/** Parse reservation time into top offset and height inside timetable (7 AM to 11 PM = 16 hours) */
const getReservationPosition = (row) => {
  // Extract 24h hour & min from row.startManila, e.g. "Sep 2, 2026 18:00"
  const m = row.startManila.match(/(\d{1,2}):(\d{2})$/);
  if (!m) return { top: 0, height: 60 };
  const h = Number(m[1]);
  const min = Number(m[2]);

  // Calendar starts at 7 AM (hour 7)
  const startHour = 7;
  const totalMinutesFromStart = Math.max(0, (h - startHour) * 60 + min);
  // Each hour row is 72px tall (1.2px per minute)
  const pxPerMinute = 1.2;
  const top = totalMinutesFromStart * pxPerMinute;
  const height = 30 * pxPerMinute; // 30-min lesson is 36px, minimum 52px for card readability
  return {
    top: `${top}px`,
    height: `${Math.max(54, height)}px`,
  };
};

const getSubjectCardTheme = (subject) => {
  const code = (subject.match(/\[(.*?)\]/) || [])[1] || '';
  if (code === 'SF') {
    return {
      bg: 'bg-blue-50/90 hover:bg-blue-100/90 border-blue-200 text-blue-950',
      icon: 'fa-solid fa-microphone',
      iconBg: 'bg-blue-500 text-white',
    };
  }
  if (code.startsWith('PP')) {
    return {
      bg: 'bg-purple-50/90 hover:bg-purple-100/90 border-purple-200 text-purple-950',
      icon: 'fa-solid fa-waveform-lines',
      iconBg: 'bg-purple-500 text-white',
    };
  }
  if (code === 'DC' || code === 'FC') {
    return {
      bg: 'bg-emerald-50/90 hover:bg-emerald-100/90 border-emerald-200 text-emerald-950',
      icon: 'fa-solid fa-comments',
      iconBg: 'bg-emerald-500 text-white',
    };
  }
  if (code === 'RW') {
    return {
      bg: 'bg-amber-50/90 hover:bg-amber-100/90 border-amber-200 text-amber-950',
      icon: 'fa-solid fa-pen-nib',
      iconBg: 'bg-amber-500 text-white',
    };
  }
  return {
    bg: 'bg-indigo-50/90 hover:bg-indigo-100/90 border-indigo-200 text-indigo-950',
    icon: 'fa-solid fa-headphones',
    iconBg: 'bg-indigo-500 text-white',
  };
};

// --- Filter Tabs -------------------------------------------------------------
const tabs = computed(() => [
  { key: 'all', label: 'All upcoming', count: teacher.reservations.length },
  { key: 'today', label: 'Today', count: teacher.todaysReservations.length },
  {
    key: 'sub',
    label: 'Substitutions',
    count: teacher.reservations.filter((r) => r.substitution).length,
  },
]);

// --- Filtering Logic ---------------------------------------------------------
const matchesSearch = (list) => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return list;
  return list.filter(
    (r) =>
      r.studentName.toLowerCase().includes(q) ||
      (r.subject && r.subject.toLowerCase().includes(q)) ||
      (r.topic && r.topic.toLowerCase().includes(q)) ||
      String(r.studentId).includes(q) ||
      (r.note && r.note.toLowerCase().includes(q))
  );
};

/**
 * What the calendar draws: the search, but not the chips.
 *
 * The chips are hidden in calendar view, and a filter you cannot see is worse
 * than one you can — a chip left on "Substitutions" would quietly empty the
 * very dates the calendar had just been navigated to. The search box is still
 * on screen there, so the search still counts.
 */
const calendarReservations = computed(() => matchesSearch(teacher.reservations));

/* ---- Jump to a date ----------------------------------------------------- *
 * The chips answer "which kind"; a list has no other way to answer "show me
 * the 23rd". Picking a date is a filter like any other, so it becomes the
 * active chip and clears the same way.
 * ------------------------------------------------------------------------ */
const jumpOpen = ref(false);
const jumpMonth = ref(new Date());
const jumpDate = ref('');

const jumpMonthTitle = computed(() =>
  jumpMonth.value.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
);
const shiftJumpMonth = (dir) => {
  const d = new Date(jumpMonth.value);
  d.setMonth(d.getMonth() + dir, 1);
  jumpMonth.value = d;
};

const dateKeyOf = (d) =>
  `${d.toLocaleDateString('en-US', { month: 'short' })} ${d.getDate()}, ${d.getFullYear()}`;

const jumpDays = computed(() => {
  const anchor = jumpMonth.value;
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const start = new Date(first);
  start.setDate(first.getDate() - first.getDay());
  const todayKey = dateKeyOf(new Date());

  return Array.from({ length: 35 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = dateKeyOf(d);
    return {
      key,
      dayNum: d.getDate(),
      inMonth: d.getMonth() === anchor.getMonth(),
      isToday: key === todayKey,
      // An empty date is still pickable; the dot just saves a wasted trip.
      hasLessons: teacher.reservations.some((r) => r.startManila.startsWith(`${key} `)),
      isPicked: key === jumpDate.value,
    };
  });
});

const pickJumpDate = (cell) => {
  jumpDate.value = cell.key;
  activeTab.value = 'date';
  jumpOpen.value = false;
};

const clearJumpDate = () => {
  jumpDate.value = '';
  if (activeTab.value === 'date') activeTab.value = 'all';
};

const filteredReservations = computed(() => {
  let list = teacher.reservations;

  if (activeTab.value === 'today') {
    list = teacher.todaysReservations;
  } else if (activeTab.value === 'sub') {
    list = list.filter((r) => r.substitution);
  } else if (activeTab.value === 'date' && jumpDate.value) {
    list = list.filter((r) => r.startManila.startsWith(`${jumpDate.value} `));
  }

  return matchesSearch(list);
});

// --- Date Grouping -----------------------------------------------------------
const extractDateKey = (row) => {
  // e.g. "Sep 2, 2026 18:00" -> "Sep 2, 2026"
  const parts = row.startManila.split(' ');
  return parts.slice(0, 3).join(' ');
};

const groupedReservations = computed(() => {
  const groupsMap = new Map();

  const firstReservation = teacher.reservations[0];
  const todayKey = firstReservation ? extractDateKey(firstReservation) : '';

  // Determine tomorrow's key (e.g. Sep 3, 2026)
  const tomorrowKey = teacher.reservations.find(
    (r) => extractDateKey(r) !== todayKey
  ) ? extractDateKey(teacher.reservations.find((r) => extractDateKey(r) !== todayKey)) : '';

  filteredReservations.value.forEach((item) => {
    const dateKey = extractDateKey(item);
    if (!groupsMap.has(dateKey)) {
      groupsMap.set(dateKey, {
        dateKey,
        isToday: dateKey === todayKey,
        isTomorrow: dateKey === tomorrowKey,
        displayDate: formatGroupHeaderDate(dateKey),
        items: [],
      });
    }
    groupsMap.get(dateKey).items.push(item);
  });

  return Array.from(groupsMap.values());
});

const formatGroupHeaderDate = (dateKey) => {
  // dateKey is "Sep 2, 2026"
  const parsed = new Date(dateKey);
  if (!isNaN(parsed.getTime())) {
    return parsed.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
  return dateKey;
};

// --- Time Formatting Utilities -----------------------------------------------
/**
 * The class time, in whichever zone the header picker is set to. This page used
 * to carry its own Manila/Tokyo/Student selector, which meant the header could
 * say JST while the table still read PHT — two controls for one question.
 */
const formatPrimaryTime = (row) => teacher.localRange(row) || row.rangeManila || row.startManila;

/**
 * The range, said the short way: "9:00 - 9:30 AM".
 *
 * The long form repeats whatever the two halves share. When both sit in the
 * same half of the day the meridiem is carried once, at the end, and the zone
 * is dropped entirely because the hour gutter beside the card already names
 * it. The full string stays on the card's tooltip and in the detail panel.
 */
const formatCardTime = (row) => {
  const [from = '', to = ''] = formatPrimaryTime(row).split('\u2013');
  const start = from.trim();
  // "9:30 AM PHT" -> "9:30 AM"
  const end = to.trim().replace(/\s+[A-Z]{2,4}$/, '');
  if (!start || !end) return start || end;
  const meridiem = (t) => (t.match(/[AP]M$/i) || [''])[0];
  return meridiem(start) && meridiem(start) === meridiem(end)
    ? `${start.replace(/\s*[AP]M$/i, '')} \u2013 ${end}`
    : `${start} \u2013 ${end}`;
};

/** The student's own clock: the one zone the picker cannot stand in for. */
const formatSecondaryTime = (row) => `Student: ${row.startStudent}`;

const resetFilters = () => {
  searchQuery.value = '';
  activeTab.value = 'all';
};
</script>

<style scoped>
/* Scoped micro-enhancements */
</style>
