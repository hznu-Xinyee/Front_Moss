<template>
  <div class="file-icon" :class="`file-type-${type}`">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
      <!-- Image files -->
      <template v-if="type === 'image'">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
        <circle cx="8.5" cy="8.5" r="1.5"/>
        <polyline points="21,15 16,10 5,21"/>
      </template>
      
      <!-- Video files -->
      <template v-else-if="type === 'video'">
        <polygon points="23 7 16 12 23 17 23 7"/>
        <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
      </template>
      
      <!-- Audio files -->
      <template v-else-if="type === 'audio'">
        <path d="M9 18V5l12-2v13"/>
        <circle cx="6" cy="18" r="3"/>
        <circle cx="18" cy="16" r="3"/>
      </template>
      
      <!-- Document files -->
      <template v-else-if="type === 'document'">
        <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2Z"/>
        <polyline points="14,2 14,8 20,8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
        <polyline points="10,9 9,9 8,9"/>
      </template>
      
      <!-- Archive files -->
      <template v-else-if="type === 'archive'">
        <polyline points="21,8 21,21 3,21 3,8"/>
        <rect x="1" y="3" width="22" height="5"/>
        <line x1="10" y1="12" x2="14" y2="12"/>
      </template>
      
      <!-- Folder -->
      <template v-else-if="type === 'folder'">
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
      </template>
      
      <!-- Default file -->
      <template v-else>
        <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2Z"/>
        <polyline points="14,2 14,8 20,8"/>
      </template>
    </svg>
  </div>
</template>

<script>
export default {
  name: 'FileIcon',
  props: {
    type: {
      type: String,
      default: 'file',
      validator: value => ['image', 'video', 'audio', 'document', 'archive', 'folder', 'file'].includes(value)
    }
  }
}
</script> 