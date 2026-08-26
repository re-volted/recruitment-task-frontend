<script setup>
import { useComments } from '~/composables/useComments'

const props = defineProps({
  photoId: {
    type: [String, Number],
    required: true
  }
})

const { fetchComments } = useComments()

const comments = ref([])
const isLoading = ref(true)
const error = ref(null)

const sortedComments = computed(() =>
  [...comments.value].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
)

async function loadComments() {
  isLoading.value = true
  error.value = null
  try {
    comments.value = await fetchComments(props.photoId)
  } catch (err) {
    error.value = 'Coś poszło nie tak. Spróbuj ponownie.'
  } finally {
    isLoading.value = false
  }
}

watch(() => props.photoId, loadComments, { immediate: true })
</script>

<template>
  <section class="bg-white border border-dashed border-gray-300 rounded-xl p-6 sm:p-8">
    <h2 class="text-lg font-semibold mb-4 mt-0">
      Komentarze
    </h2>

    <ul class="space-y-4">
      <li v-for="comment in sortedComments" :key="comment.id"
        class="pb-4 border-b last-of-type:pb-0 last-of-type:border-0">
        {{ comment }}
      </li>
    </ul>
  </section>
</template>
