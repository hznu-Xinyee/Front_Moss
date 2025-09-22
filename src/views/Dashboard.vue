<template>
  <div class="dashboard fade-in">
    <div class="dashboard-header">
      <h1>Dashboard</h1>
      <p class="text-secondary">Welcome to Moss File Management System</p>
    </div>

    <div class="dashboard-grid">
      <!-- Quick Stats -->
      <div class="card stats-card">
        <div class="card-header">
          <h3>Quick Stats</h3>
        </div>
        <div class="card-body">
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-value">{{ stats.totalFiles }}</div>
              <div class="stat-label">Total Files</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ formatFileSize(stats.totalSize) }}</div>
              <div class="stat-label">Total Size</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ stats.totalFolders }}</div>
              <div class="stat-label">Folders</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ stats.recentUploads }}</div>
              <div class="stat-label">Recent Uploads</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Upload -->
      <div class="card upload-card">
        <div class="card-header">
          <h3>Quick Upload</h3>
        </div>
        <div class="card-body">
          <FileUploadZone @upload="handleQuickUpload" />
        </div>
      </div>

      <!-- Recent Files -->
      <div class="card recent-files-card">
        <div class="card-header">
          <h3>Recent Files</h3>
          <router-link to="/files" class="btn btn-ghost btn-sm">View All</router-link>
        </div>
        <div class="card-body">
          <div class="recent-files-list">
            <div 
              v-for="file in recentFiles" 
              :key="file.moss_id"
              class="recent-file-item"
            >
              <div class="file-icon">
                <FileIcon :type="file.file_type" />
              </div>
              <div class="file-info">
                <div class="file-name">{{ file.original_filename }}</div>
                <div class="file-meta text-secondary">
                  {{ formatFileSize(file.file_size) }} • {{ formatDate(file.created_at) }}
                </div>
              </div>
              <div class="file-actions">
                <button class="btn btn-ghost btn-sm" @click="downloadFile(file.moss_id)">
                  Download
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- System Status -->
      <div class="card status-card">
        <div class="card-header">
          <h3>System Status</h3>
        </div>
        <div class="card-body">
          <div class="status-items">
            <div class="status-item">
              <div class="status-indicator-dot success"></div>
              <span>OSS Service</span>
              <span class="status-value text-success">Healthy</span>
            </div>
            <div class="status-item">
              <div class="status-indicator-dot success"></div>
              <span>Database</span>
              <span class="status-value text-success">Connected</span>
            </div>
            <div class="status-item">
              <div class="status-indicator-dot success"></div>
              <span>File Deduplication</span>
              <span class="status-value text-success">Enabled</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import FileUploadZone from '@/components/FileUploadZone.vue'
import FileIcon from '@/components/FileIcon.vue'

export default {
  name: 'Dashboard',
  components: {
    FileUploadZone,
    FileIcon
  },
  data() {
    return {
      stats: {
        totalFiles: 0,
        totalSize: 0,
        totalFolders: 0,
        recentUploads: 0
      },
      recentFiles: []
    }
  },
  async mounted() {
    await this.loadDashboardData()
  },
  methods: {
    async loadDashboardData() {
      try {
        // TODO: Implement API calls
        // const stats = await this.$api.getStatistics()
        // const recentFiles = await this.$api.getRecentFiles()
        
        // Mock data for now
        this.stats = {
          totalFiles: 1247,
          totalSize: 2147483648, // 2GB in bytes
          totalFolders: 45,
          recentUploads: 12
        }
        
        this.recentFiles = [
          {
            moss_id: '1',
            original_filename: 'presentation.pdf',
            file_size: 2048576,
            file_type: 'document',
            created_at: new Date().toISOString()
          },
          {
            moss_id: '2',
            original_filename: 'video_demo.mp4',
            file_size: 52428800,
            file_type: 'video',
            created_at: new Date(Date.now() - 3600000).toISOString()
          }
        ]
      } catch (error) {
        console.error('Failed to load dashboard data:', error)
      }
    },
    
    async handleQuickUpload(file) {
      try {
        // TODO: Implement upload API call
        console.log('Quick upload:', file)
        await this.loadDashboardData() // Refresh stats
      } catch (error) {
        console.error('Upload failed:', error)
      }
    },
    
    async downloadFile(mossId) {
      try {
        // TODO: Implement download API call
        console.log('Download file:', mossId)
      } catch (error) {
        console.error('Download failed:', error)
      }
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
      
      if (diffHours < 1) return 'Just now'
      if (diffHours < 24) return `${diffHours}h ago`
      if (diffHours < 48) return 'Yesterday'
      return date.toLocaleDateString()
    }
  }
}
</script> 