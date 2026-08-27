<script setup>
import { useComments } from '~/composables/useComments'
import { formatDate } from '~/utils/format'

const props = defineProps({
  photoId: {
    type: [String, Number],
    required: true
  }
})

const { sortedComments, pending, error, refresh: loadComments } = useComments(
  () => props.photoId,
  // { delayMs: 0, forceError: true }, // uncomment to remove additional delay or force an error
)
</script>

<template>
  <section class="bg-white border border-dashed border-gray-300 rounded-xl p-6 sm:p-8">
    <h2 class="text-lg font-semibold mb-4 mt-0">
      Komentarze
      <span v-if="!pending && !error"> ({{ sortedComments.length }})</span>
    </h2>

    <!-- Loading state -->
    <ul v-if="pending" class="space-y-4" aria-busy="true" aria-label="Ładowanie komentarzy">
      <li v-for="n in 3" :key="n"
        class="flex gap-3 animate-pulse pb-4 border-b last-of-type:pb-0 last-of-type:border-0">
        <div class="w-10 h-10 rounded-full bg-gray-200 shrink-0" />

        <div class="flex-1 space-y-2.5 py-1">
          <div class="h-3 bg-gray-200 rounded w-1/4" />
          <div class="h-3 bg-gray-200 rounded w-3/4" />
        </div>
      </li>
    </ul>

    <!-- Error state -->
    <div v-else-if="error" class="text-center py-4">
      <p class="text-red-600 mb-3">{{ error?.message || 'Coś poszło nie tak. Spróbuj ponownie.' }}</p>

      <button class="px-4 py-2 text-sm font-medium rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
        @click="loadComments">
        Spróbuj ponownie
      </button>
    </div>

    <!-- Empty state -->
    <p v-else-if="!sortedComments.length" class="text-gray-500 text-center py-4 m-0">
      Nikt jeszcze nie skomentował tego zdjęcia. Bądź pierwszy!
    </p>

    <!-- Comments list -->
    <ul v-else class="space-y-4">
      <li v-for="comment in sortedComments" :key="comment.id"
        class="flex gap-3 pb-4 border-b last-of-type:pb-0 last-of-type:border-0">
        <img :src="comment.avatar" :alt="comment.author" class="w-10 h-10 rounded-full shrink-0 object-cover"
          loading="lazy">

        <div class="flex flex-col gap-y-1 sm:gap-y-0.5">
          <div class="flex gap-2 items-baseline justify-between sm:justify-start">
            <span class="font-medium text-xs sm:text-sm">{{ comment.author }}</span>

            <time :datetime="comment.createdAt" class="text-xs text-gray-400">
              {{ formatDate(comment.createdAt) }}
            </time>
          </div>

          <p class="text-sm text-gray-700">{{ comment.content }}</p>
        </div>
      </li>
    </ul>
  </section>
</template>
