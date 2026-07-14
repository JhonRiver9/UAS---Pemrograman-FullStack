<script setup>
import { computed } from 'vue'
import { statusLabel } from '@/utils/formatters'
const props = defineProps({ status: { type: String, required: true } })
const badgeClass = computed(() => ({ pending: 'text-bg-warning', approved: 'text-bg-success', rejected: 'text-bg-danger', returned: 'text-bg-primary', cancelled: 'text-bg-secondary' })[props.status] || 'text-bg-light')
</script>
<template><span class="badge rounded-pill" :class="badgeClass">{{ statusLabel(status) }}</span></template>
