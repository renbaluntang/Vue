<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import {
  SUBJECT_CATEGORIES,
  SUBJECT_LABELS,
  isSubjectMatchingFilter,
  getSubjectInstructorCount,
  INSTRUCTORS,
} from "./constants";
import SubjectCode from "@/components/SubjectCode.vue";
import SubjectGuideModal from "./SubjectGuideModal.vue";

const props = defineProps({
  modelValue: {
    type: String,
    default: "ALL",
  },
  favoritesOnly: {
    type: Boolean,
    default: false,
  },
  favoritesCount: {
    type: Number,
    default: 0,
  },
  showFavoritesButton: {
    type: Boolean,
    default: true,
  },
  compact: {
    type: Boolean,
    default: false,
  },
  // Subject codes this student may not book (e.g. the one-off free trial
  // once it has been used), so they are never offered as a filter.
  excludeCodes: {
    type: Array,
    default: () => [],
  },
  // Show "What do these mean?" with the subjects guide. Off by default so
  // the older booking pages that share this bar stay as they were.
  showGuide: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["update:modelValue", "update:favoritesOnly"]);

/** The categories with any excluded subject taken out. */
const categories = computed(() =>
  props.excludeCodes.length
    ? SUBJECT_CATEGORIES.map((cat) => ({
        ...cat,
        codes: cat.codes.filter((c) => !props.excludeCodes.includes(c)),
        subjects: cat.subjects.filter((sub) => !props.excludeCodes.includes(sub.code)),
      }))
    : SUBJECT_CATEGORIES
);

const isDropdownOpen = ref(false);
const searchQuery = ref("");
const dropdownRef = ref(null);

const activeCategory = computed(() => {
  if (!props.modelValue || props.modelValue === "ALL") return "ALL";
  if (props.modelValue.startsWith("CAT_")) {
    return props.modelValue.replace("CAT_", "");
  }
  for (const cat of SUBJECT_CATEGORIES) {
    if (cat.codes.includes(props.modelValue)) {
      return cat.id;
    }
  }
  return "ALL";
});

const selectedSubjectObject = computed(() => {
  if (!props.modelValue || props.modelValue === "ALL") return null;
  if (props.modelValue.startsWith("CAT_")) {
    const cat = SUBJECT_CATEGORIES.find((c) => c.id === props.modelValue.replace("CAT_", ""));
    return cat ? { label: `All ${cat.shortName}`, isCategory: true } : null;
  }
  for (const cat of SUBJECT_CATEGORIES) {
    const sub = cat.subjects.find((s) => s.code === props.modelValue);
    if (sub) return { ...sub, categoryIcon: cat.icon, categoryName: cat.shortName };
  }
  return { code: props.modelValue, name: SUBJECT_LABELS[props.modelValue] || props.modelValue };
});

const currentSubChips = computed(() => {
  if (activeCategory.value === "ALL") return [];
  const cat = categories.value.find((c) => c.id === activeCategory.value);
  if (!cat) return [];
  return [
    { code: `CAT_${cat.id}`, label: `All ${cat.shortName}`, isCategory: true, count: getSubjectInstructorCount(`CAT_${cat.id}`) },
    ...cat.subjects.map((s) => ({
      code: s.code,
      // The box already shows the code, so "PP101 Vowels" reads as "Vowels".
      label: (s.short || s.name).replace(new RegExp(`^${s.badge}\\s+`), ""),
      badge: s.badge,
      name: s.name,
      count: getSubjectInstructorCount(s.code),
    })),
  ];
});

const filteredCategoriesForDropdown = computed(() => {
  const query = searchQuery.value.toLowerCase().trim();
  if (!query) return categories.value;

  return categories.value.map((cat) => {
    const matchingSubjects = cat.subjects.filter(
      (s) =>
        s.name.toLowerCase().includes(query) ||
        s.code.toLowerCase().includes(query) ||
        s.badge.toLowerCase().includes(query) ||
        cat.name.toLowerCase().includes(query)
    );
    return {
      ...cat,
      subjects: matchingSubjects,
    };
  }).filter((cat) => cat.subjects.length > 0);
});

const selectFilter = (val) => {
  emit("update:modelValue", val);
  isDropdownOpen.value = false;
};

const selectCategoryTab = (catId) => {
  if (catId === "ALL") {
    emit("update:modelValue", "ALL");
  } else {
    emit("update:modelValue", `CAT_${catId}`);
  }
};

const isGuideOpen = ref(false);
/** A subject picked in the guide becomes the filter, and the guide closes. */
const pickFromGuide = (code) => {
  emit("update:modelValue", code);
  isGuideOpen.value = false;
};

const clearFilter = () => {
  emit("update:modelValue", "ALL");
  isDropdownOpen.value = false;
};

const handleClickOutside = (e) => {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target)) {
    isDropdownOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener("click", handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
});
</script>

<template>
  <div class="w-full space-y-2.5">
    <SubjectGuideModal
      v-if="showGuide"
      :open="isGuideOpen"
      :model-value="modelValue"
      :exclude-codes="excludeCodes"
      @close="isGuideOpen = false"
      @pick="pickFromGuide"
    />
    <!-- Top Row: Category Tabs + Dropdown Menu + Favorites -->
    <!-- On phones this row anchors the subject list, so the list spans the
         row's full width instead of starting at the button and running off
         the screen. -->
    <div class="relative flex items-center justify-between gap-2 sm:static sm:flex-wrap sm:gap-2.5">
      
      <!-- Category Segmented Control & Dropdown Trigger -->
      <div class="flex min-w-0 items-center gap-1.5 sm:flex-wrap">

        <!-- On phones the four category tabs don't fit in one line, so they
             become one compact dropdown and the whole filter stays a single
             row. -->
        <div class="relative sm:hidden">
          <select
            :value="activeCategory"
            @change="selectCategoryTab($event.target.value)"
            aria-label="Category"
            class="h-8 cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pl-2.5 pr-7 text-[11px] font-semibold text-slate-700 outline-none transition hover:border-slate-300 focus:border-brighture-gold focus:ring-2 focus:ring-brighture-gold/30"
          >
            <option value="ALL">All ({{ INSTRUCTORS.length }})</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.shortName }}</option>
          </select>
          <i class="fa-solid fa-chevron-down pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[9px] text-slate-400" aria-hidden="true"></i>
        </div>

        <!-- Category Tabs -->
        <div class="hidden items-center rounded-xl bg-slate-100 p-1 text-[11px] font-semibold text-slate-600 sm:inline-flex">
          <button
            type="button"
            @click="selectCategoryTab('ALL')"
            :class="`whitespace-nowrap rounded-lg px-2.5 py-1 transition-all duration-150 ${
              activeCategory === 'ALL'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`"
          >
            All ({{ INSTRUCTORS.length }})
          </button>
          
          <button
            v-for="cat in categories"
            :key="cat.id"
            type="button"
            @click="selectCategoryTab(cat.id)"
            :class="`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1 transition-all duration-150 ${
              activeCategory === cat.id
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`"
          >
            <i :class="cat.icon" aria-hidden="true"></i>
            <span>{{ cat.shortName }}</span>
          </button>
        </div>

        <!-- Subject Popover Trigger Button -->
        <div class="sm:relative" ref="dropdownRef">
          <button
            type="button"
            @click="isDropdownOpen = !isDropdownOpen"
            :class="`inline-flex h-8 items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-semibold transition-all ${
              modelValue !== 'ALL' && !modelValue.startsWith('CAT_')
                ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                : isDropdownOpen
                ? 'border-slate-300 bg-slate-100 text-slate-900'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`"
            title="Browse all specific subjects"
          >
            <i class="fa-solid fa-book-open text-xs text-indigo-500" aria-hidden="true"></i>
            <span class="flex min-w-0 max-w-[160px] sm:max-w-[200px]">
              <SubjectCode
                v-if="selectedSubjectObject && !selectedSubjectObject.isCategory"
                :subject="selectedSubjectObject.code"
                size="sm"
              />
              <span v-else class="truncate"><span class="sm:hidden">Subject</span><span class="hidden sm:inline">Select Subject…</span></span>
            </span>
            <svg
              class="h-3 w-3 transition-transform duration-200"
              :class="isDropdownOpen ? 'rotate-180' : ''"
              fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <!-- Dropdown Popover -->
          <div
            v-if="isDropdownOpen"
            class="absolute inset-x-0 top-full mt-1.5 z-50 w-auto sm:right-auto sm:w-72 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-black/10 text-slate-800 animate-in fade-in zoom-in-95 origin-top-left"
          >
            <!-- Search bar -->
            <div class="relative mb-1.5">
              <svg class="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Search subject or code"
                class="w-full rounded-lg border border-slate-200 bg-slate-50 py-1 pl-8 pr-7 text-xs text-slate-800 outline-none focus:border-slate-400 focus:bg-white transition placeholder:text-slate-400"
                autofocus
              />
              <button
                v-if="searchQuery"
                type="button"
                @click="searchQuery = ''"
                class="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                aria-label="Clear search"
              >
                <i class="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            </div>

            <!-- "All Subjects" Option -->
            <button
              type="button"
              @click="clearFilter"
              :class="`w-full flex items-center justify-between rounded-lg px-2 py-1 text-xs font-semibold transition mb-1 ${
                modelValue === 'ALL' ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
              }`"
            >
              <span class="flex items-center gap-2">
                <i class="fa-solid fa-wand-magic-sparkles text-amber-500" aria-hidden="true"></i>
                <span>All Subjects</span>
              </span>
              <span :class="modelValue === 'ALL' ? 'text-slate-300' : 'text-slate-400'" class="text-[10px]">
                {{ INSTRUCTORS.length }} teachers
              </span>
            </button>

            <!-- Categorized list -->
            <div class="max-h-60 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
              <div v-for="cat in filteredCategoriesForDropdown" :key="cat.id">
                <div class="px-2 pb-0.5 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <i :class="cat.icon" aria-hidden="true"></i>
                  <span>{{ cat.name }}</span>
                </div>
                <div>
                  <button
                    v-for="sub in cat.subjects"
                    :key="sub.code"
                    type="button"
                    @click="selectFilter(sub.code)"
                    :class="`w-full flex items-center justify-between rounded-md px-2 py-1 text-xs transition text-left ${
                      modelValue === sub.code
                        ? 'bg-slate-900 text-white font-bold'
                        : 'text-slate-700 hover:bg-slate-100 font-medium'
                    }`"
                  >
                    <div class="flex items-center min-w-0 pr-2">
                      <SubjectCode :subject="sub.code" size="sm" />
                    </div>
                    <span :class="modelValue === sub.code ? 'text-slate-300' : 'text-slate-400'" class="text-[10px] shrink-0">
                      {{ getSubjectInstructorCount(sub.code) }}
                    </span>
                  </button>
                </div>
              </div>

              <div v-if="filteredCategoriesForDropdown.length === 0" class="py-4 text-center text-xs text-slate-400">
                No subjects matching "{{ searchQuery }}"
              </div>
            </div>
          </div>
        </div>

        <!-- Active Filter Badge with Clear Button (if specific subject is selected) -->
        <button
          v-if="modelValue !== 'ALL'"
          type="button"
          @click="clearFilter"
          class="inline-flex items-center gap-1 rounded-full bg-slate-100 hover:bg-slate-200 px-2 py-1 text-[10px] font-bold text-slate-600 transition"
          title="Reset to all subjects"
        >
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          <span>Clear subject filter</span>
        </button>

        <!-- For a student who doesn't know the subjects yet: opens a guide
             saying what each one is, where any can be picked as the filter. -->
        <button
          v-if="showGuide"
          type="button"
          @click="isGuideOpen = true"
          class="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-1.5 py-1 text-[11px] font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <i class="fa-regular fa-circle-question text-[11px] text-brighture-bronze" aria-hidden="true"></i>
          <span class="hidden sm:inline">What do these mean?</span>
          <span class="sm:hidden">Subjects?</span>
        </button>

      </div>

      <!-- Right side: whatever the page adds (such as a result count),
           then the favourites toggle. -->
      <div class="ml-auto flex shrink-0 items-center gap-2 sm:gap-2.5">
      <slot name="end" />
      <!-- Favorites Toggle (if enabled) -->
      <button
        v-if="showFavoritesButton"
        type="button"
        @click="emit('update:favoritesOnly', !favoritesOnly)"
        :aria-pressed="favoritesOnly"
        :class="`inline-flex h-8 items-center gap-1.5 rounded-xl border px-2.5 text-[11px] sm:px-3 font-semibold transition-all shrink-0 ${
          favoritesOnly
            ? 'border-rose-200 bg-rose-50 text-rose-800 shadow-xs font-bold'
            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
        }`"
      >
        <!-- A heart, matching the favourite button on each teacher card. -->
        <i :class="favoritesOnly ? 'fa-solid fa-heart text-rose-500' : 'fa-regular fa-heart text-slate-400'" aria-hidden="true"></i>
        <!-- On phones the heart and count say enough; the name stays for
             screen readers. -->
        <span class="sr-only sm:not-sr-only">Favorites</span>
        <span
          v-if="favoritesCount > 0"
          :class="`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
            favoritesOnly ? 'bg-rose-200 text-rose-900' : 'bg-slate-100 text-slate-500'
          }`"
        >
          {{ favoritesCount }}
        </span>
      </button>
      </div>

    </div>

    <!-- Tier 2: Contextual Sub-Chips Strip (Only shows when a specific category is active) -->
    <div
      v-if="currentSubChips.length > 0"
      class="flex items-center gap-1.5 overflow-x-auto pb-0.5 custom-scrollbar transition-all duration-200"
    >
      <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0 mr-0.5">
        Refine:
      </span>
      <button
        v-for="chip in currentSubChips"
        :key="chip.code"
        type="button"
        @click="emit('update:modelValue', chip.code)"
        :class="`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold transition-all shrink-0 ${
          modelValue === chip.code
            ? 'bg-slate-900 text-white shadow-xs'
            : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
        }`"
      >
        <SubjectCode v-if="chip.badge" :subject="chip.code" :show-name="false" size="sm" />
        <span>{{ chip.label }}</span>
        <span :class="modelValue === chip.code ? 'text-slate-300' : 'text-slate-400'" class="text-[10px]">
          ({{ chip.count }})
        </span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  height: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}
</style>
