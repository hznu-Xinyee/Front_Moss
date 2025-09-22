<template>
  <div class="statistics fade-in">
    <div class="statistics-header">
      <h1>Statistics</h1>
      <p class="text-secondary">System analytics and file statistics</p>
    </div>

    <div class="statistics-grid">
      <!-- Overview Cards -->
      <div class="card overview-card">
        <div class="card-header">
          <h3>System Overview</h3>
          <div class="refresh-btn">
            <button class="btn btn-ghost btn-sm" @click="refreshData" :disabled="loading">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" :class="{ spinning: loading }">
                <polyline points="23 4 23 10 17 10"/>
                <polyline points="1 20 1 14 7 14"/>
                <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/>
              </svg>
            </button>
          </div>
        </div>
        <div class="card-body">
          <div class="overview-stats">
            <div class="overview-stat">
              <div class="stat-icon files">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2Z"/>
                  <polyline points="14,2 14,8 20,8"/>
                </svg>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ stats.totalFiles.toLocaleString() }}</div>
                <div class="stat-label">Total Files</div>
              </div>
            </div>
            
            <div class="overview-stat">
              <div class="stat-icon storage">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <ellipse cx="12" cy="5" rx="9" ry="3"/>
                  <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
                  <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
                </svg>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ formatFileSize(stats.totalSize) }}</div>
                <div class="stat-label">Total Storage</div>
              </div>
            </div>
            
            <div class="overview-stat">
              <div class="stat-icon folders">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
                </svg>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ stats.totalFolders.toLocaleString() }}</div>
                <div class="stat-label">Folders</div>
              </div>
            </div>
            
            <div class="overview-stat">
              <div class="stat-icon users">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ stats.activeUsers.toLocaleString() }}</div>
                <div class="stat-label">Active Users</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- File Types Distribution -->
      <div class="card file-types-card">
        <div class="card-header">
          <h3>File Types Distribution</h3>
        </div>
        <div class="card-body">
          <div class="file-types-chart">
            <div 
              v-for="type in fileTypes" 
              :key="type.name"
              class="file-type-item"
            >
              <div class="file-type-info">
                <div class="file-type-icon" :class="`type-${type.name}`">
                  <FileIcon :type="type.name" />
                </div>
                <div class="file-type-details">
                  <div class="file-type-name">{{ type.label }}</div>
                  <div class="file-type-count">{{ type.count.toLocaleString() }} files</div>
                </div>
              </div>
              <div class="file-type-bar">
                <div 
                  class="file-type-fill" 
                  :class="`type-${type.name}`"
                  :style="{ width: type.percentage + '%' }"
                ></div>
              </div>
              <div class="file-type-percentage">{{ type.percentage.toFixed(1) }}%</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Storage Usage -->
      <div class="card storage-card">
        <div class="card-header">
          <h3>Storage Usage</h3>
        </div>
        <div class="card-body">
          <div class="storage-overview">
            <div class="storage-circle">
              <svg width="120" height="120" viewBox="0 0 120 120">
                <circle 
                  cx="60" 
                  cy="60" 
                  r="50" 
                  fill="none" 
                  stroke="var(--color-border-light)" 
                  stroke-width="8"
                />
                <circle 
                  cx="60" 
                  cy="60" 
                  r="50" 
                  fill="none" 
                  stroke="var(--color-accent)" 
                  stroke-width="8"
                  stroke-dasharray="314.16"
                  :stroke-dashoffset="314.16 - (314.16 * storageUsagePercentage / 100)"
                  stroke-linecap="round"
                  transform="rotate(-90 60 60)"
                />
              </svg>
              <div class="storage-center">
                <div class="storage-percentage">{{ storageUsagePercentage.toFixed(1) }}%</div>
                <div class="storage-label">Used</div>
              </div>
            </div>
            <div class="storage-details">
              <div class="storage-item">
                <span class="storage-dot used"></span>
                <span>Used: {{ formatFileSize(stats.usedStorage) }}</span>
              </div>
              <div class="storage-item">
                <span class="storage-dot available"></span>
                <span>Available: {{ formatFileSize(stats.totalStorage - stats.usedStorage) }}</span>
              </div>
              <div class="storage-item">
                <span class="storage-dot total"></span>
                <span>Total: {{ formatFileSize(stats.totalStorage) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="card activity-card">
        <div class="card-header">
          <h3>Recent Activity</h3>
        </div>
        <div class="card-body">
          <div class="activity-timeline">
            <div 
              v-for="activity in recentActivity" 
              :key="activity.id"
              class="activity-item"
            >
              <div class="activity-icon" :class="activity.type">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <template v-if="activity.type === 'upload'">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="7,10 12,15 17,10"/>
                    <line x1="12" y1="15" x2="12" y2="3"/>
                  </template>
                  <template v-else-if="activity.type === 'download'">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="17,8 12,3 7,8"/>
                    <line x1="12" y1="3" x2="12" y2="15"/>
                  </template>
                  <template v-else-if="activity.type === 'delete'">
                    <polyline points="3,6 5,6 21,6"/>
                    <path d="m19,6v14a2,2 0 0,1-2,2H7a2,2 0 0,1-2-2V6m3,0V4a2,2 0 0,1,2-2h4a2,2 0 0,1,2,2v2"/>
                  </template>
                </svg>
              </div>
              <div class="activity-content">
                <div class="activity-description">{{ activity.description }}</div>
                <div class="activity-time">{{ formatTime(activity.timestamp) }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Top Users -->
      <div class="card users-card">
        <div class="card-header">
          <h3>Top Users</h3>
        </div>
        <div class="card-body">
          <div class="users-list">
            <div 
              v-for="(user, index) in topUsers" 
              :key="user.name"
              class="user-item"
            >
              <div class="user-rank">{{ index + 1 }}</div>
              <div class="user-avatar">
                {{ user.name.charAt(0).toUpperCase() }}
              </div>
              <div class="user-info">
                <div class="user-name">{{ user.name }}</div>
                <div class="user-stats">{{ user.fileCount }} files • {{ formatFileSize(user.totalSize) }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- System Health -->
      <div class="card health-card">
        <div class="card-header">
          <h3>System Health</h3>
        </div>
        <div class="card-body">
          <div class="health-items">
            <div class="health-item">
              <div class="health-indicator" :class="systemHealth.oss.status">
                <div class="health-dot"></div>
              </div>
              <div class="health-info">
                <div class="health-name">OSS Service</div>
                <div class="health-status">{{ systemHealth.oss.message }}</div>
              </div>
              <div class="health-uptime">{{ systemHealth.oss.uptime }}</div>
            </div>
            
            <div class="health-item">
              <div class="health-indicator" :class="systemHealth.database.status">
                <div class="health-dot"></div>
              </div>
              <div class="health-info">
                <div class="health-name">Database</div>
                <div class="health-status">{{ systemHealth.database.message }}</div>
              </div>
              <div class="health-uptime">{{ systemHealth.database.uptime }}</div>
            </div>
            
            <div class="health-item">
              <div class="health-indicator" :class="systemHealth.deduplication.status">
                <div class="health-dot"></div>
              </div>
              <div class="health-info">
                <div class="health-name">Deduplication</div>
                <div class="health-status">{{ systemHealth.deduplication.message }}</div>
              </div>
              <div class="health-uptime">{{ systemHealth.deduplication.uptime }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import FileIcon from '@/components/FileIcon.vue'

export default {
  name: 'Statistics',
  components: {
    FileIcon
  },
  data() {
    return {
      loading: false,
      stats: {
        totalFiles: 0,
        totalSize: 0,
        totalFolders: 0,
        activeUsers: 0,
        usedStorage: 0,
        totalStorage: 0
      },
      fileTypes: [],
      recentActivity: [],
      topUsers: [],
      systemHealth: {
        oss: { status: 'healthy', message: 'Operational', uptime: '99.9%' },
        database: { status: 'healthy', message: 'Connected', uptime: '99.8%' },
        deduplication: { status: 'healthy', message: 'Active', uptime: '99.7%' }
      }
    }
  },
  computed: {
    storageUsagePercentage() {
      if (this.stats.totalStorage === 0) return 0
      return (this.stats.usedStorage / this.stats.totalStorage) * 100
    }
  },
  async mounted() {
    await this.loadStatistics()
  },
  methods: {
    async loadStatistics() {
      this.loading = true
      try {
        // TODO: Implement API calls
        // const stats = await this.$api.getStatistics()
        // const fileTypes = await this.$api.getFileTypeDistribution()
        // const activity = await this.$api.getRecentActivity()
        // const users = await this.$api.getTopUsers()
        
        // Mock data for now
        this.stats = {
          totalFiles: 12847,
          totalSize: 5368709120, // 5GB
          totalFolders: 245,
          activeUsers: 28,
          usedStorage: 3758096384, // 3.5GB
          totalStorage: 10737418240 // 10GB
        }
        
        this.fileTypes = [
          { name: 'image', label: 'Images', count: 5420, percentage: 42.2 },
          { name: 'document', label: 'Documents', count: 3210, percentage: 25.0 },
          { name: 'video', label: 'Videos', count: 2150, percentage: 16.7 },
          { name: 'audio', label: 'Audio', count: 1567, percentage: 12.2 },
          { name: 'archive', label: 'Archives', count: 500, percentage: 3.9 }
        ]
        
        this.recentActivity = [
          {
            id: 1,
            type: 'upload',
            description: 'user1 uploaded presentation.pdf',
            timestamp: new Date()
          },
          {
            id: 2,
            type: 'download',
            description: 'user2 downloaded video_demo.mp4',
            timestamp: new Date(Date.now() - 300000)
          },
          {
            id: 3,
            type: 'delete',
            description: 'user3 deleted old_file.txt',
            timestamp: new Date(Date.now() - 600000)
          }
        ]
        
        this.topUsers = [
          { name: 'Alice Johnson', fileCount: 1247, totalSize: 2147483648 },
          { name: 'Bob Smith', fileCount: 892, totalSize: 1073741824 },
          { name: 'Carol Davis', fileCount: 654, totalSize: 536870912 },
          { name: 'David Wilson', fileCount: 432, totalSize: 268435456 },
          { name: 'Eva Brown', fileCount: 321, totalSize: 134217728 }
        ]
        
      } catch (error) {
        console.error('Failed to load statistics:', error)
      } finally {
        this.loading = false
      }
    },
    
    async refreshData() {
      await this.loadStatistics()
    },
    
    formatFileSize(bytes) {
      if (bytes === 0) return '0 B'
      const k = 1024
      const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    },
    
    formatTime(timestamp) {
      const now = new Date()
      const time = new Date(timestamp)
      const diffMs = now - time
      const diffMinutes = Math.floor(diffMs / (1000 * 60))
      const diffHours = Math.floor(diffMinutes / 60)
      
      if (diffMinutes < 1) return 'Just now'
      if (diffMinutes < 60) return `${diffMinutes}m ago`
      if (diffHours < 24) return `${diffHours}h ago`
      return time.toLocaleDateString()
    }
  }
}
</script> 