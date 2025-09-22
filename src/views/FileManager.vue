<template>
  <div class="file-manager">
    <div class="file-manager-header">
      <div class="header-left">
        <h1>File Manager</h1>
        <p class="text-secondary">Manage your files and folders</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="showCreateFolderModal = true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
            <line x1="12" y1="11" x2="12" y2="17"/>
            <line x1="9" y1="14" x2="15" y2="14"/>
          </svg>
          New Folder
        </button>
        <button class="btn btn-primary" @click="showUploadModal = true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7,10 12,15 17,10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Upload Files
        </button>
      </div>
    </div>

    <!-- Search and Filters -->
    <div class="file-controls">
      <div class="search-section">
        <div class="search-input-wrapper">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
          </svg>
          <input 
            v-model="searchQuery"
            type="text" 
            class="input search-input"
            placeholder="Search files..."
            @input="handleSearch"
          />
        </div>
      </div>
      
      <div class="filter-section">
        <select v-model="selectedFileType" class="filter-select" @change="applyFilters">
          <option value="">All Types</option>
          <option value="image">Images</option>
          <option value="video">Videos</option>
          <option value="audio">Audio</option>
          <option value="document">Documents</option>
          <option value="archive">Archives</option>
        </select>
        
        <select v-model="sortBy" class="filter-select" @change="applySorting">
          <option value="created_at">Date Created</option>
          <option value="name">Name</option>
          <option value="size">Size</option>
          <option value="type">Type</option>
        </select>
        
        <button 
          class="btn btn-ghost view-toggle"
          @click="toggleView"
          :title="viewMode === 'grid' ? 'Switch to List View' : 'Switch to Grid View'"
        >
          <svg v-if="viewMode === 'grid'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="8" y1="6" x2="21" y2="6"/>
            <line x1="8" y1="12" x2="21" y2="12"/>
            <line x1="8" y1="18" x2="21" y2="18"/>
            <line x1="3" y1="6" x2="3.01" y2="6"/>
            <line x1="3" y1="12" x2="3.01" y2="12"/>
            <line x1="3" y1="18" x2="3.01" y2="18"/>
          </svg>
          <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="7" height="7"/>
            <rect x="14" y="3" width="7" height="7"/>
            <rect x="14" y="14" width="7" height="7"/>
            <rect x="3" y="14" width="7" height="7"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- File List/Grid -->
    <div class="file-content">
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Loading files...</p>
      </div>
      
      <div v-else-if="filteredFiles.length === 0" class="empty-state">
        <div class="empty-icon">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
            <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2Z"/>
            <polyline points="14,2 14,8 20,8"/>
          </svg>
        </div>
        <h3>No files found</h3>
        <p class="text-secondary">
          {{ searchQuery ? 'Try adjusting your search terms' : 'Upload some files to get started' }}
        </p>
      </div>
      
      <div v-else class="file-list-container">
        <div class="file-list" :class="viewMode">
        <div 
          v-for="file in paginatedFiles" 
          :key="file.moss_id"
          class="file-item"
          @click="selectFile(file)"
          :class="{ selected: selectedFiles.includes(file.moss_id) }"
        >
          <div class="file-icon-wrapper">
            <FileIcon :type="file.file_type" />
            <div v-if="selectedFiles.includes(file.moss_id)" class="selection-indicator">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20,6 9,17 4,12"/>
              </svg>
            </div>
          </div>
          
          <div class="file-details">
            <div class="file-name" :title="file.original_filename">
              {{ file.original_filename }}
            </div>
            <div class="file-meta">
              <span class="file-size">{{ formatFileSize(file.file_size) }}</span>
              <span class="file-date">{{ formatDate(file.created_at) }}</span>
              <span v-if="file.created_by" class="file-author">by {{ file.created_by }}</span>
            </div>
          </div>
          
          <div class="file-actions" @click.stop>
            <button 
              class="btn btn-ghost btn-sm action-btn"
              @click="downloadFile(file)"
              title="Download"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7,10 12,15 17,10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
            </button>
            
            <button 
              class="btn btn-ghost btn-sm action-btn"
              @click="previewFile(file)"
              title="Preview"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            </button>
            
            <button 
              class="btn btn-ghost btn-sm action-btn delete-btn"
              @click="confirmDelete(file)"
              title="Delete"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3,6 5,6 21,6"/>
                <path d="m19,6v14a2,2 0 0,1-2,2H7a2,2 0 0,1-2-2V6m3,0V4a2,2 0 0,1,2-2h4a2,2 0 0,1,2,2v2"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
      
      <!-- Pagination -->
      <div v-if="totalPages > 1" class="pagination">
        <button 
          class="btn btn-ghost btn-sm"
          :disabled="currentPage === 1"
          @click="goToPage(currentPage - 1)"
        >
          Previous
        </button>
        
        <div class="page-numbers">
          <button 
            v-for="page in visiblePages" 
            :key="page"
            class="btn btn-ghost btn-sm page-btn"
            :class="{ active: page === currentPage }"
            @click="goToPage(page)"
          >
            {{ page }}
          </button>
        </div>
        
        <button 
          class="btn btn-ghost btn-sm"
          :disabled="currentPage === totalPages"
          @click="goToPage(currentPage + 1)"
        >
          Next
        </button>
        </div>
      </div>
    </div>

    <!-- Bulk Actions -->
    <div v-if="selectedFiles.length > 0" class="bulk-actions">
      <div class="bulk-info">
        {{ selectedFiles.length }} file{{ selectedFiles.length > 1 ? 's' : '' }} selected
      </div>
      <div class="bulk-buttons">
        <button class="btn btn-secondary btn-sm" @click="clearSelection">
          Clear Selection
        </button>
        <button class="btn btn-primary btn-sm" @click="bulkDownload">
          Download Selected
        </button>
        <button class="btn btn-ghost btn-sm delete-btn" @click="bulkDelete">
          Delete Selected
        </button>
      </div>
    </div>

    <!-- Upload Modal -->
    <div v-if="showUploadModal" class="modal-overlay" @click="showUploadModal = false">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h3>Upload Files</h3>
          <button class="btn btn-ghost btn-sm" @click="showUploadModal = false">×</button>
        </div>
        <div class="modal-body">
          <FileUploadZone @upload="handleUpload" @complete="handleUploadComplete" />
        </div>
      </div>
    </div>

    <!-- Create Folder Modal -->
    <div v-if="showCreateFolderModal" class="modal-overlay" @click="showCreateFolderModal = false">
      <div class="modal create-folder-modal" @click.stop>
        <div class="modal-header">
          <h3>Create New Folder</h3>
          <button class="btn btn-ghost btn-sm" @click="showCreateFolderModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label for="folderName" class="form-label">Folder Name</label>
            <input 
              id="folderName"
              v-model="newFolderName"
              type="text" 
              class="input"
              placeholder="Enter folder name..."
              @keyup.enter="createFolder"
              ref="folderNameInput"
            />
            <div v-if="folderNameError" class="error-message">
              {{ folderNameError }}
            </div>
          </div>
          <div class="modal-actions">
            <button class="btn btn-ghost" @click="showCreateFolderModal = false">
              Cancel
            </button>
            <button 
              class="btn btn-primary" 
              @click="createFolder"
              :disabled="!canCreateFolder"
            >
              Create Folder
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import FileIcon from '@/components/FileIcon.vue'
import FileUploadZone from '@/components/FileUploadZone.vue'

export default {
  name: 'FileManager',
  components: {
    FileIcon,
    FileUploadZone
  },
  data() {
    return {
      files: [],
      filteredFiles: [],
      selectedFiles: [],
      loading: false,
      searchQuery: '',
      selectedFileType: '',
      sortBy: 'created_at',
      viewMode: 'list', // 'list' or 'grid'
      currentPage: 1,
      itemsPerPage: 20,
      showUploadModal: false,
      showCreateFolderModal: false,
      newFolderName: '',
      folderNameError: ''
    }
  },
  computed: {
    paginatedFiles() {
      const start = (this.currentPage - 1) * this.itemsPerPage
      const end = start + this.itemsPerPage
      return this.filteredFiles.slice(start, end)
    },
    
    totalPages() {
      return Math.ceil(this.filteredFiles.length / this.itemsPerPage)
    },
    
    visiblePages() {
      const pages = []
      const maxVisible = 5
      let start = Math.max(1, this.currentPage - Math.floor(maxVisible / 2))
      let end = Math.min(this.totalPages, start + maxVisible - 1)
      
      if (end - start + 1 < maxVisible) {
        start = Math.max(1, end - maxVisible + 1)
      }
      
      for (let i = start; i <= end; i++) {
        pages.push(i)
      }
      
      return pages
    },
    
    canCreateFolder() {
      return this.newFolderName && this.newFolderName.trim() && !this.folderNameError
    }
  },
  async mounted() {
    await this.loadFiles()
  },
  watch: {
    newFolderName() {
      // Clear error when user types
      this.folderNameError = ''
    },
    showCreateFolderModal(newVal) {
      if (newVal) {
        // Focus input when modal opens
        this.$nextTick(() => {
          if (this.$refs.folderNameInput) {
            this.$refs.folderNameInput.focus()
          }
        })
      } else {
        // Reset form when modal closes
        this.newFolderName = ''
        this.folderNameError = ''
      }
    }
  },
  methods: {
    async loadFiles() {
      this.loading = true
      try {
        // TODO: Implement API call
        // const response = await this.$api.getFiles()
        // this.files = response.data
        
        // 清空样例数据，等待实际API实现
        this.files = []
        
        this.applyFilters()
      } catch (error) {
        console.error('Failed to load files:', error)
      } finally {
        this.loading = false
      }
    },
    
    handleSearch() {
      this.currentPage = 1
      this.applyFilters()
    },
    
    applyFilters() {
      let filtered = [...this.files]
      
      // Search filter
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase()
        filtered = filtered.filter(file => 
          file.original_filename.toLowerCase().includes(query) ||
          (file.created_by && file.created_by.toLowerCase().includes(query))
        )
      }
      
      // Type filter
      if (this.selectedFileType) {
        filtered = filtered.filter(file => file.file_type === this.selectedFileType)
      }
      
      this.filteredFiles = filtered
      this.applySorting()
    },
    
    applySorting() {
      this.filteredFiles.sort((a, b) => {
        switch (this.sortBy) {
          case 'name':
            return a.original_filename.localeCompare(b.original_filename)
          case 'size':
            return b.file_size - a.file_size
          case 'type':
            return a.file_type.localeCompare(b.file_type)
          case 'created_at':
          default:
            return new Date(b.created_at) - new Date(a.created_at)
        }
      })
    },
    
    toggleView() {
      this.viewMode = this.viewMode === 'list' ? 'grid' : 'list'
    },
    
    selectFile(file) {
      const index = this.selectedFiles.indexOf(file.moss_id)
      if (index > -1) {
        this.selectedFiles.splice(index, 1)
      } else {
        this.selectedFiles.push(file.moss_id)
      }
    },
    
    clearSelection() {
      this.selectedFiles = []
    },
    
    async downloadFile(file) {
      try {
        // TODO: Implement download API call
        console.log('Download file:', file.moss_id)
      } catch (error) {
        console.error('Download failed:', error)
      }
    },
    
    previewFile(file) {
      // TODO: Implement file preview
      console.log('Preview file:', file.moss_id)
    },
    
    confirmDelete(file) {
      if (confirm(`Are you sure you want to delete "${file.original_filename}"?`)) {
        this.deleteFile(file)
      }
    },
    
    async deleteFile(file) {
      try {
        // TODO: Implement delete API call
        console.log('Delete file:', file.moss_id)
        await this.loadFiles() // Refresh list
      } catch (error) {
        console.error('Delete failed:', error)
      }
    },
    
    async bulkDownload() {
      try {
        // TODO: Implement bulk download
        console.log('Bulk download:', this.selectedFiles)
      } catch (error) {
        console.error('Bulk download failed:', error)
      }
    },
    
    async bulkDelete() {
      if (confirm(`Are you sure you want to delete ${this.selectedFiles.length} files?`)) {
        try {
          // TODO: Implement bulk delete API call
          console.log('Bulk delete:', this.selectedFiles)
          this.selectedFiles = []
          await this.loadFiles() // Refresh list
        } catch (error) {
          console.error('Bulk delete failed:', error)
        }
      }
    },
    
    goToPage(page) {
      if (page >= 1 && page <= this.totalPages) {
        this.currentPage = page
      }
    },
    
    async handleUpload(uploadData) {
      try {
        // TODO: Implement upload API call
        console.log('Upload:', uploadData)
      } catch (error) {
        console.error('Upload failed:', error)
      }
    },
    
    async handleUploadComplete() {
      this.showUploadModal = false
      await this.loadFiles() // Refresh file list
    },

    async createFolder() {
      console.log('createFolder called with name:', this.newFolderName)
      console.log('folderNameError:', this.folderNameError)
      console.log('canCreateFolder:', this.canCreateFolder)
      
      // Validate folder name
      if (!this.validateFolderName()) {
        console.log('Validation failed')
        return
      }

      try {
        // TODO: Implement create folder API call
        console.log('Create folder:', this.newFolderName)
        
        // Mock folder creation for now
        const newFolder = {
          moss_id: 'folder_' + Date.now(),
          original_filename: this.newFolderName,
          file_size: 0,
          file_type: 'folder',
          created_at: new Date().toISOString(),
          created_by: 'current_user',
          is_folder: true
        }
        
        this.files.unshift(newFolder)
        this.applyFilters()
        
        // Close modal and reset form
        this.showCreateFolderModal = false
        this.newFolderName = ''
        this.folderNameError = ''
        
      } catch (error) {
        console.error('Create folder failed:', error)
        this.folderNameError = 'Failed to create folder. Please try again.'
      }
    },

    validateFolderName() {
      const name = this.newFolderName.trim()
      console.log('validateFolderName called with:', name)
      
      // Basic validation
      if (!name) {
        console.log('Validation failed: empty name')
        this.folderNameError = 'Folder name is required'
        return false
      }
      
      if (name.length > 255) {
        this.folderNameError = 'Folder name is too long'
        return false
      }
      
      // Check for invalid characters
      if (/[<>:"/\\|?*]/.test(name)) {
        this.folderNameError = 'Invalid characters in folder name'
        return false
      }
      
      // Check for existing folder (simplified)
      if (this.files) {
        const exists = this.files.some(file => 
          file.file_type === 'folder' && 
          file.original_filename.toLowerCase() === name.toLowerCase()
        )
        
        if (exists) {
          this.folderNameError = 'Folder already exists'
          return false
        }
      }
      
      // Clear error if validation passes
      console.log('Validation passed for:', name)
      this.folderNameError = ''
      return true
    },
    
    formatFileSize(bytes) {
      if (bytes === 0) return '0 B'
      const k = 1024
      const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    },
    
    formatDate(dateString) {
      const date = new Date(dateString)
      const now = new Date()
      const diffMs = now - date
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
      const diffDays = Math.floor(diffHours / 24)
      
      if (diffHours < 1) return 'Just now'
      if (diffHours < 24) return `${diffHours}h ago`
      if (diffDays < 7) return `${diffDays}d ago`
      return date.toLocaleDateString()
    }
  }
}
</script> 