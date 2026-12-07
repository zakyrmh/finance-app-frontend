<script setup lang="ts">
definePageMeta({
  layout: false,
  middleware: [
    () => {
      const userCookie = useCookie('waletify_user')
      if (userCookie.value) {
        return navigateTo('/dashboard')
      }
      return navigateTo('/login')
    }
  ]
})
</script>

<template>
  <div />
</template>
