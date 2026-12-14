<script setup lang="ts">
defineProps<{
  name: string
  size?: number
}>()
</script>

<template>
  <svg
    :width="size || 18"
    :height="size || 18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.9"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    class="aildb-icon"
  >
    <!-- Exact SVG ports of src/icons.rs -->
    <template v-if="name === 'brand'">
      <polygon points="12,2.5 21,7.5 12,12.5 3,7.5" fill="currentColor" fill-opacity="0.22" />
      <polyline points="3,12.2 12,17.2 21,12.2" />
      <polyline points="3,16.8 12,21.8 21,16.8" />
    </template>
    <template v-else-if="name === 'search'">
      <circle cx="10.8" cy="10.8" r="6.8" />
      <line x1="15.8" y1="15.8" x2="20.8" y2="20.8" />
    </template>
    <template v-else-if="name === 'layers'">
      <polygon points="12,3.5 20.5,8 12,12.5 3.5,8" />
      <polyline points="3.5,12.5 12,17 20.5,12.5" />
      <polyline points="3.5,16.5 12,21 20.5,16.5" />
    </template>
    <template v-else-if="name === 'list'">
      <circle cx="5" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
      <line x1="9" y1="6.5" x2="20" y2="6.5" />
      <circle cx="5" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <line x1="9" y1="12" x2="20" y2="12" />
      <circle cx="5" cy="17.5" r="1.2" fill="currentColor" stroke="none" />
      <line x1="9" y1="17.5" x2="20" y2="17.5" />
    </template>
    <template v-else-if="name === 'hammer'">
      <polygon points="4,17.5 13.5,8 16,10.5 6.5,20" />
      <polygon points="11.5,6 15.5,3.5 20.5,8.5 18,12.5" />
    </template>
    <template v-else-if="name === 'plug'">
      <line x1="9" y1="4" x2="9" y2="8.5" />
      <line x1="15" y1="4" x2="15" y2="8.5" />
      <polygon points="6.5,8.5 17.5,8.5 16,14.5 8,14.5" />
      <line x1="12" y1="14.5" x2="12" y2="20.5" />
    </template>
    <template v-else-if="name === 'database'">
      <path d="M4.5 6.5 Q12 3 19.5 6.5 Q12 10 4.5 6.5 Z" />
      <line x1="4.5" y1="6.5" x2="4.5" y2="17.5" />
      <line x1="19.5" y1="6.5" x2="19.5" y2="17.5" />
      <path d="M4.5 12 Q12 15.5 19.5 12" />
      <path d="M4.5 17.5 Q12 21 19.5 17.5" />
    </template>
    <template v-else-if="name === 'folder'">
      <polygon points="3,6.5 9.5,6.5 11.5,9 21,9 21,19 3,19" />
    </template>
    <template v-else-if="name === 'terminal'">
      <polyline points="5,8 10.5,12.5 5,17" />
      <line x1="12.5" y1="17" x2="19.5" y2="17" />
    </template>
    <template v-else-if="name === 'copy'">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <polyline points="6,15 4.5,15 4.5,4.5 15,4.5 15,6" />
    </template>
    <template v-else-if="name === 'check'">
      <polyline points="5,12.5 10,17.5 19.5,7" />
    </template>
    <template v-else-if="name === 'download'">
      <line x1="12" y1="4.5" x2="12" y2="15.5" />
      <polyline points="7,11 12,16 17,11" />
      <path d="M4.5 17.5 L4.5 19.5 L19.5 19.5 L19.5 17.5" />
    </template>
    <template v-else-if="name === 'chevron-down'">
      <polyline points="6,9 12,15 18,9" />
    </template>
    <template v-else-if="name === 'arrow-right'">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="13,6 19,12 13,18" />
    </template>
    <template v-else-if="name === 'external'">
      <path d="M14 4.5 L19.5 4.5 L19.5 10" />
      <line x1="10" y1="14" x2="19.5" y2="4.5" />
      <path d="M18 14 L18 19.5 L4.5 19.5 L4.5 6 L10 6" />
    </template>
  </svg>
</template>

<style scoped>
.aildb-icon {
  flex-shrink: 0;
  display: inline-block;
  vertical-align: middle;
}
</style>
