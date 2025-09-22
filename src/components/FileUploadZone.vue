<template>
  <div 
    class="upload-zone"
    :class="{ 
      'drag-over': isDragOver,
      'uploading': isUploading,
      'has-files': selectedFiles.length > 0
    }"
    @drop="handleDrop"
    @dragover="handleDragOver"
    @dragenter="handleDragEnter"
    @dragleave="handleDragLeave"
    @click="triggerFileInput"
  >
    <input
      ref="fileInput"
      type="file"
      multiple
      class="file-input"
      @change="handleFileSelect"
    />
    
    <div class="upload-content">
      <div v-if="!isUploading && selectedFiles.length === 0" class="upload-prompt">
        <div class="upload-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7,10 12,15 17,10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
        </div>
        <h4>Drop files here or click to upload</h4>
        <p class="text-secondary">Support for multiple files upload</p>
      </div>
      
      <div v-else-if="isUploading" class="upload-progress">
        <div class="progress-icon">
          <div class="spinner"></div>
        </div>
        <h4>Uploading files...</h4>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: uploadProgress + '%' }"></div>
        </div>
        <p class="text-secondary">{{ uploadedCount }} of {{ totalFiles }} files uploaded</p>
      </div>
      
      <div v-else class="selected-files">
        <h4>Selected Files ({{ selectedFiles.length }})</h4>
        <div class="file-list">
          <div 
            v-for="(file, index) in selectedFiles" 
            :key="index"
            class="file-item"
          >
            <div class="file-icon">
              <FileIcon :type="getFileType(file.name)" />
            </div>
            <div class="file-info">
              <div class="file-name">{{ file.name }}</div>
              <div class="file-size text-secondary">{{ formatFileSize(file.size) }}</div>
            </div>
            <button 
              class="btn btn-ghost btn-sm remove-file"
              @click.stop="removeFile(index)"
            >
              ×
            </button>
          </div>
        </div>
        
        <div class="upload-actions">
          <div class="folder-input">
            <label>Folder Path:</label>
            <input 
              v-model="folderPath" 
              type="text" 
              class="input"
              placeholder="e.g., documents/2024"
            />
          </div>
          <div class="upload-buttons">
            <button class="btn btn-secondary" @click="clearFiles">Clear</button>
            <button class="btn btn-primary" @click="startUpload">Upload Files</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import FileIcon from './FileIcon.vue'

export default {
  name: 'FileUploadZone',
  components: {
    FileIcon
  },
  emits: ['upload', 'progress', 'complete'],
  data() {
    return {
      isDragOver: false,
      isUploading: false,
      selectedFiles: [],
      folderPath: '',
      uploadProgress: 0,
      uploadedCount: 0,
      totalFiles: 0
    }
  },
  methods: {
    handleDragOver(e) {
      e.preventDefault()
      this.isDragOver = true
    },
    
    handleDragEnter(e) {
      e.preventDefault()
      this.isDragOver = true
    },
    
    handleDragLeave(e) {
      e.preventDefault()
      // Only set isDragOver to false if we're leaving the upload zone entirely
      if (!this.$el.contains(e.relatedTarget)) {
        this.isDragOver = false
      }
    },
    
    handleDrop(e) {
      e.preventDefault()
      this.isDragOver = false
      
      const files = Array.from(e.dataTransfer.files)
      this.addFiles(files)
    },
    
    triggerFileInput() {
      if (!this.isUploading) {
        this.$refs.fileInput.click()
      }
    },
    
    handleFileSelect(e) {
      const files = Array.from(e.target.files)
      this.addFiles(files)
      // Clear the input so the same file can be selected again
      e.target.value = ''
    },
    
    addFiles(files) {
      // Filter out duplicates and add new files
      const newFiles = files.filter(file => {
        return !this.selectedFiles.some(existing => 
          existing.name === file.name && existing.size === file.size
        )
      })
      
      this.selectedFiles.push(...newFiles)
    },
    
    removeFile(index) {
      this.selectedFiles.splice(index, 1)
    },
    
    clearFiles() {
      this.selectedFiles = []
      this.folderPath = ''
    },
    
    async startUpload() {
      if (this.selectedFiles.length === 0) return
      
      this.isUploading = true
      this.uploadProgress = 0
      this.uploadedCount = 0
      this.totalFiles = this.selectedFiles.length
      
      try {
        for (let i = 0; i < this.selectedFiles.length; i++) {
          const file = this.selectedFiles[i]
          
          // Emit upload event for each file
          this.$emit('upload', {
            file,
            folderPath: this.folderPath || 'uploads',
            index: i,
            total: this.totalFiles
          })
          
          // Simulate upload progress (replace with actual API call)
          await this.simulateUpload()
          
          this.uploadedCount++
          this.uploadProgress = Math.round((this.uploadedCount / this.totalFiles) * 100)
          
          this.$emit('progress', {
            progress: this.uploadProgress,
            uploaded: this.uploadedCount,
            total: this.totalFiles
          })
        }
        
        this.$emit('complete', {
          files: this.selectedFiles,
          folderPath: this.folderPath
        })
        
        // Reset state after successful upload
        setTimeout(() => {
          this.clearFiles()
          this.isUploading = false
        }, 1000)
        
      } catch (error) {
        console.error('Upload failed:', error)
        this.isUploading = false
      }
    },
    
    async simulateUpload() {
      // Simulate upload delay (replace with actual API call)
      return new Promise(resolve => {
        setTimeout(resolve, 500 + Math.random() * 1000)
      })
    },
    
    getFileType(filename) {
      const ext = filename.split('.').pop().toLowerCase()
      
      if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext)) {
        return 'image'
      } else if (['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm'].includes(ext)) {
        return 'video'
      } else if (['mp3', 'wav', 'flac', 'aac', 'ogg'].includes(ext)) {
        return 'audio'
      } else if (['pdf', 'doc', 'docx', 'txt', 'rtf'].includes(ext)) {
        return 'document'
      } else if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) {
        return 'archive'
      } else {
        return 'file'
      }
    },
    
    formatFileSize(bytes) {
      if (bytes === 0) return '0 B'
      const k = 1024
      const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }
  }
}
</script> 