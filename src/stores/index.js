import { defineStore } from 'pinia'
import { ossApi, fileApi, systemApi, apiUtils } from '@/utils/api'

// Main application store
export const useAppStore = defineStore('app', {
  state: () => ({
    // System info
    systemInfo: null,
    systemHealth: {
      status: 'unknown',
      services: {}
    },
    
    // Loading states
    loading: {
      system: false,
      files: false,
      upload: false,
      stats: false
    },
    
    // Error handling
    errors: [],
    
    // Notifications
    notifications: []
  }),
  
  getters: {
    isSystemHealthy: (state) => state.systemHealth.status === 'healthy',
    hasErrors: (state) => state.errors.length > 0,
    hasNotifications: (state) => state.notifications.length > 0
  },
  
  actions: {
    // System actions
    async loadSystemInfo() {
      this.loading.system = true
      try {
        const info = await systemApi.getInfo()
        this.systemInfo = info
      } catch (error) {
        this.addError('Failed to load system info', error)
      } finally {
        this.loading.system = false
      }
    },
    
    async checkSystemHealth() {
      try {
        const health = await systemApi.healthCheck()
        this.systemHealth = {
          status: 'healthy',
          services: { api: health }
        }
        
        // Also check OSS health
        const ossHealth = await ossApi.checkHealth()
        this.systemHealth.services.oss = ossHealth
      } catch (error) {
        this.systemHealth = {
          status: 'error',
          services: {}
        }
        this.addError('System health check failed', error)
      }
    },
    
    // Error handling
    addError(message, error = null) {
      const errorItem = {
        id: Date.now(),
        message,
        details: error?.message || error,
        timestamp: new Date().toISOString()
      }
      this.errors.push(errorItem)
      
      // Auto-remove error after 10 seconds
      setTimeout(() => {
        this.removeError(errorItem.id)
      }, 10000)
    },
    
    removeError(errorId) {
      const index = this.errors.findIndex(e => e.id === errorId)
      if (index > -1) {
        this.errors.splice(index, 1)
      }
    },
    
    clearErrors() {
      this.errors = []
    },
    
    // Notifications
    addNotification(type, message, duration = 5000) {
      const notification = {
        id: Date.now(),
        type, // 'success', 'info', 'warning', 'error'
        message,
        timestamp: new Date().toISOString()
      }
      this.notifications.push(notification)
      
      // Auto-remove notification
      if (duration > 0) {
        setTimeout(() => {
          this.removeNotification(notification.id)
        }, duration)
      }
      
      return notification.id
    },
    
    removeNotification(notificationId) {
      const index = this.notifications.findIndex(n => n.id === notificationId)
      if (index > -1) {
        this.notifications.splice(index, 1)
      }
    },
    
    clearNotifications() {
      this.notifications = []
    }
  }
})

// File management store
export const useFileStore = defineStore('files', {
  state: () => ({
    // File data
    files: [],
    selectedFiles: [],
    currentFile: null,
    
    // Pagination
    pagination: {
      currentPage: 1,
      pageSize: 20,
      total: 0,
      totalPages: 0
    },
    
    // Filters and search
    filters: {
      search: '',
      fileType: '',
      createdBy: '',
      sortBy: 'created_at',
      sortOrder: 'desc'
    },
    
    // View settings
    viewMode: 'list', // 'list' or 'grid'
    
    // Loading states
    loading: {
      list: false,
      upload: false,
      delete: false,
      download: false
    },
    
    // Upload progress
    uploadProgress: {
      active: false,
      files: [],
      completed: 0,
      total: 0,
      percentage: 0
    }
  }),
  
  getters: {
    filteredFiles: (state) => {
      let filtered = [...state.files]
      
      // Apply search filter
      if (state.filters.search) {
        const search = state.filters.search.toLowerCase()
        filtered = filtered.filter(file => 
          file.original_filename.toLowerCase().includes(search) ||
          (file.created_by && file.created_by.toLowerCase().includes(search))
        )
      }
      
      // Apply type filter
      if (state.filters.fileType) {
        filtered = filtered.filter(file => file.file_type === state.filters.fileType)
      }
      
      // Apply creator filter
      if (state.filters.createdBy) {
        filtered = filtered.filter(file => file.created_by === state.filters.createdBy)
      }
      
      // Apply sorting
      filtered.sort((a, b) => {
        const { sortBy, sortOrder } = state.filters
        let aValue = a[sortBy]
        let bValue = b[sortBy]
        
        // Handle different data types
        if (sortBy === 'created_at') {
          aValue = new Date(aValue)
          bValue = new Date(bValue)
        } else if (sortBy === 'original_filename') {
          aValue = aValue.toLowerCase()
          bValue = bValue.toLowerCase()
        }
        
        let result = 0
        if (aValue < bValue) result = -1
        else if (aValue > bValue) result = 1
        
        return sortOrder === 'desc' ? -result : result
      })
      
      return filtered
    },
    
    paginatedFiles: (state) => {
      const filtered = state.filteredFiles
      const start = (state.pagination.currentPage - 1) * state.pagination.pageSize
      const end = start + state.pagination.pageSize
      return filtered.slice(start, end)
    },
    
    hasSelectedFiles: (state) => state.selectedFiles.length > 0,
    selectedFilesCount: (state) => state.selectedFiles.length,
    
    isUploading: (state) => state.uploadProgress.active
  },
  
  actions: {
    // File list management
    async loadFiles(params = {}) {
      this.loading.list = true
      try {
        const response = await fileApi.listFiles({
          skip: (this.pagination.currentPage - 1) * this.pagination.pageSize,
          limit: this.pagination.pageSize,
          ...params
        })
        
        this.files = response.files || response.data || []
        this.pagination.total = response.total || this.files.length
        this.pagination.totalPages = Math.ceil(this.pagination.total / this.pagination.pageSize)
      } catch (error) {
        const appStore = useAppStore()
        appStore.addError('Failed to load files', error)
      } finally {
        this.loading.list = false
      }
    },
    
    async searchFiles(searchParams) {
      this.loading.list = true
      try {
        const response = await fileApi.searchFiles(searchParams)
        this.files = response.files || response.data || []
        this.pagination.total = response.total || this.files.length
        this.pagination.totalPages = Math.ceil(this.pagination.total / this.pagination.pageSize)
      } catch (error) {
        const appStore = useAppStore()
        appStore.addError('Search failed', error)
      } finally {
        this.loading.list = false
      }
    },
    
    // File operations
    async uploadFiles(files, folderPath, createdBy = null) {
      const appStore = useAppStore()
      
      this.uploadProgress = {
        active: true,
        files: files.map(f => ({ name: f.name, status: 'pending' })),
        completed: 0,
        total: files.length,
        percentage: 0
      }
      
      try {
        const results = await apiUtils.uploadMultipleFiles(
          files,
          folderPath,
          createdBy,
          (progress) => {
            this.uploadProgress.completed = progress.completed
            this.uploadProgress.percentage = progress.percentage
            
            // Update file status
            const fileIndex = this.uploadProgress.files.findIndex(f => f.name === progress.currentFile)
            if (fileIndex > -1) {
              this.uploadProgress.files[fileIndex].status = progress.error ? 'error' : 'completed'
            }
          }
        )
        
        const successful = results.filter(r => r.success).length
        const failed = results.filter(r => !r.success).length
        
        if (successful > 0) {
          appStore.addNotification('success', `Successfully uploaded ${successful} file${successful > 1 ? 's' : ''}`)
          await this.loadFiles() // Refresh file list
        }
        
        if (failed > 0) {
          appStore.addNotification('warning', `Failed to upload ${failed} file${failed > 1 ? 's' : ''}`)
        }
        
        return results
      } catch (error) {
        appStore.addError('Upload failed', error)
        throw error
      } finally {
        setTimeout(() => {
          this.uploadProgress.active = false
        }, 1000)
      }
    },
    
    async downloadFile(file) {
      const appStore = useAppStore()
      this.loading.download = true
      
      try {
        const result = await apiUtils.downloadFileWithProgress(file.moss_id)
        
        // Create download link
        const url = window.URL.createObjectURL(result.data)
        const link = document.createElement('a')
        link.href = url
        link.download = result.filename || file.original_filename
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
        
        appStore.addNotification('success', `Downloaded ${file.original_filename}`)
      } catch (error) {
        appStore.addError('Download failed', error)
      } finally {
        this.loading.download = false
      }
    },
    
    async deleteFiles(mossIds, deletedBy = null) {
      const appStore = useAppStore()
      this.loading.delete = true
      
      try {
        const results = await apiUtils.deleteMultipleFiles(mossIds, deletedBy)
        
        const successful = results.filter(r => r.success).length
        const failed = results.filter(r => !r.success).length
        
        if (successful > 0) {
          appStore.addNotification('success', `Successfully deleted ${successful} file${successful > 1 ? 's' : ''}`)
          await this.loadFiles() // Refresh file list
          this.clearSelection() // Clear selection
        }
        
        if (failed > 0) {
          appStore.addNotification('warning', `Failed to delete ${failed} file${failed > 1 ? 's' : ''}`)
        }
        
        return results
      } catch (error) {
        appStore.addError('Delete failed', error)
        throw error
      } finally {
        this.loading.delete = false
      }
    },
    
    // Selection management
    selectFile(mossId) {
      if (!this.selectedFiles.includes(mossId)) {
        this.selectedFiles.push(mossId)
      }
    },
    
    deselectFile(mossId) {
      const index = this.selectedFiles.indexOf(mossId)
      if (index > -1) {
        this.selectedFiles.splice(index, 1)
      }
    },
    
    toggleFileSelection(mossId) {
      if (this.selectedFiles.includes(mossId)) {
        this.deselectFile(mossId)
      } else {
        this.selectFile(mossId)
      }
    },
    
    selectAllFiles() {
      this.selectedFiles = this.filteredFiles.map(f => f.moss_id)
    },
    
    clearSelection() {
      this.selectedFiles = []
    },
    
    // Filter and pagination
    updateFilters(newFilters) {
      this.filters = { ...this.filters, ...newFilters }
      this.pagination.currentPage = 1 // Reset to first page
    },
    
    setPage(page) {
      if (page >= 1 && page <= this.pagination.totalPages) {
        this.pagination.currentPage = page
      }
    },
    
    setViewMode(mode) {
      this.viewMode = mode
    }
  }
})

// Statistics store
export const useStatsStore = defineStore('stats', {
  state: () => ({
    // Overview statistics
    overview: {
      totalFiles: 0,
      totalSize: 0,
      totalFolders: 0,
      activeUsers: 0,
      usedStorage: 0,
      totalStorage: 0
    },
    
    // File type distribution
    fileTypes: [],
    
    // Recent activity
    recentActivity: [],
    
    // Top users
    topUsers: [],
    
    // System health
    systemHealth: {},
    
    // Loading state
    loading: false,
    
    // Last update timestamp
    lastUpdated: null
  }),
  
  getters: {
    storageUsagePercentage: (state) => {
      if (state.overview.totalStorage === 0) return 0
      return (state.overview.usedStorage / state.overview.totalStorage) * 100
    },
    
    isDataStale: (state) => {
      if (!state.lastUpdated) return true
      const fiveMinutesAgo = Date.now() - 5 * 60 * 1000
      return new Date(state.lastUpdated).getTime() < fiveMinutesAgo
    }
  },
  
  actions: {
    async loadStatistics() {
      this.loading = true
      const appStore = useAppStore()
      
      try {
        const stats = await apiUtils.getComprehensiveStats()
        
        // Update overview stats
        this.overview = {
          totalFiles: stats.files.total_files || 0,
          totalSize: stats.files.total_size || 0,
          totalFolders: stats.files.total_folders || 0,
          activeUsers: stats.files.active_users || 0,
          usedStorage: stats.files.used_storage || 0,
          totalStorage: stats.files.total_storage || 0
        }
        
        // Update file types
        this.fileTypes = stats.files.file_types || []
        
        // Update recent activity
        this.recentActivity = stats.files.recent_activity || []
        
        // Update top users
        this.topUsers = stats.files.top_users || []
        
        // Update system health
        this.systemHealth = stats.system || {}
        
        this.lastUpdated = new Date().toISOString()
      } catch (error) {
        appStore.addError('Failed to load statistics', error)
      } finally {
        this.loading = false
      }
    },
    
    async refreshStats() {
      await this.loadStatistics()
      const appStore = useAppStore()
      appStore.addNotification('info', 'Statistics refreshed')
    }
  }
}) 