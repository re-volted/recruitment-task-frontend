import { computed, toValue } from 'vue'
import { createSimulatedFetch } from '~/utils/fetch'
import { filterByPhotoId } from '~/utils/filter'

export const createUseComments = (useFetchImpl) => {
  return (photoId, options = {}) => {
    const { data: allComments, status, error, refresh } = useFetchImpl('/api/comments.json', {
      key: 'comments',
      $fetch: createSimulatedFetch(options),
      server: false, // lets Nuxt read files in /public instead of forcing to use server - necessary for support local json by useFetch
      default: () => []
    })

    const comments = computed(() =>
      filterByPhotoId(allComments.value, toValue(photoId))
    )

    const sortedComments = computed(() =>
      [...comments.value].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    )

    // due to `server: false` there's a delay before fetching and native pending state is initially false
    const pending = computed(() => status.value === 'idle' || status.value === 'pending')

    return { comments, sortedComments, pending, error, refresh }
  }
}

export const useComments = (photoId, options = {}) => createUseComments(useFetch)(photoId, options)
