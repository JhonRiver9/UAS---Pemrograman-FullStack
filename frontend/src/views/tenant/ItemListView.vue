<script setup>
import { onMounted, ref, watch } from 'vue'
import itemService from '@/services/itemService'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import AlertMessage from '@/components/AlertMessage.vue'
import { formatCurrency } from '@/utils/formatters'
import { getErrorMessage } from '@/utils/errorHandler'
const items=ref([]); const search=ref(''); const loading=ref(true); const error=ref(''); let timer
async function load(){loading.value=true; error.value=''; try{const {data}=await itemService.list({available:1,search:search.value});items.value=data.data}catch(e){error.value=getErrorMessage(e)}finally{loading.value=false}}
watch(search,()=>{clearTimeout(timer);timer=setTimeout(load,350)}); onMounted(load)
</script>
<template><div class="d-flex flex-wrap justify-content-between gap-3 align-items-end mb-4"><div><p class="small-label mb-1">Katalog</p><h1 class="h2 mb-1">Barang tersedia</h1><p class="text-secondary mb-0">Pilih barang yang ingin kamu pinjam.</p></div><div class="input-group" style="max-width:340px"><span class="input-group-text bg-white"><i class="bi bi-search"></i></span><input v-model="search" class="form-control" placeholder="Cari barang..."></div></div><AlertMessage :message="error"/><LoadingSpinner v-if="loading"/><div v-else-if="!items.length" class="card content-card empty-state"><i class="bi bi-box-seam display-4"></i><p class="mt-3">Barang tidak ditemukan.</p></div><div v-else class="row g-4"><div v-for="item in items" :key="item.id" class="col-12 col-sm-6 col-lg-4"><div class="card item-card h-100"><img v-if="item.image_url" :src="item.image_url" class="item-cover card-img-top" :alt="item.name"><div v-else class="item-placeholder"><i class="bi bi-box2-heart"></i></div><div class="card-body d-flex flex-column p-4"><div class="d-flex justify-content-between gap-2"><h2 class="h5">{{ item.name }}</h2><span class="badge text-bg-light">Stok {{ item.stock }}</span></div><p class="text-secondary small flex-grow-1">{{ item.description || 'Tidak ada deskripsi.' }}</p><div class="fw-bold text-success mb-3">{{ formatCurrency(item.price_per_day) }} <span class="text-secondary fw-normal small">/ hari</span></div><RouterLink :to="{name:'borrow-item',params:{id:item.id}}" class="btn btn-success w-100">Pinjam barang</RouterLink></div></div></div></div></template>
