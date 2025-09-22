import axios from 'axios'

// Create axios instance with base configuration
const api = axios.create({
  baseURL: '/api/v1',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor for adding auth token
api.interceptors.request.use(
  (config) => {
    // TODO: Add authentication token if needed
    // const token = localStorage.getItem('auth_token')
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`
    // }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    console.error('API Error:', error)
    
    // Handle different error types
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response
      
      switch (status) {
        case 401:
          // Unauthorized - redirect to login
          console.error('Unauthorized access')
          break
        case 403:
          // Forbidden
          console.error('Access forbidden')
          break
        case 404:
          // Not found
          console.error('Resource not found')
          break
        case 500:
          // Server error
          console.error('Server error')
          break
        default:
          console.error('Request failed:', data?.message || error.message)
      }
      
      return Promise.reject(data || error.response)
    } else if (error.request) {
      // Network error
      console.error('Network error:', error.message)
      return Promise.reject({ message: 'Network error. Please check your connection.' })
    } else {
      // Other error
      console.error('Error:', error.message)
      return Promise.reject({ message: error.message })
    }
  }
)

// OSS Operations
export const ossApi = {
  // Upload file
  async uploadFile(file, folderPath, createdBy = null) {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('folder_path', folderPath)
    if (createdBy) {
      formData.append('created_by', createdBy)
    }
    
    return api.post('/oss/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },

  // Check if file exists
  async checkFileExists(ossPath) {
    return api.get('/oss/exists', {
      params: { oss_path: ossPath }
    })
  },

  // Download file
  async downloadFile(mossId, enableProgress = false) {
    return api.get(`/oss/download/${mossId}`, {
      params: { enable_progress: enableProgress }
    })
  },

  // Generate presigned URL
  async generateUrl(mossId, expireSeconds = 3600) {
    return api.get(`/oss/url/${mossId}`, {
      params: { expire_seconds: expireSeconds }
    })
  },

  // List files in folder
  async listFiles(folderPath) {
    return api.get('/oss/list', {
      params: { folder_path: folderPath }
    })
  },

  // Delete file
  async deleteFile(mossId, deletedBy = null) {
    const params = deletedBy ? { deleted_by: deletedBy } : {}
    return api.delete(`/oss/${mossId}`, { params })
  },

  // OSS health check
  async checkHealth() {
    return api.get('/oss/health')
  }
}

// File Management Operations
export const fileApi = {
  // Create file mapping
  async createFile(fileData) {
    return api.post('/files/', fileData)
  },

  // Get file info
  async getFile(mossId) {
    return api.get(`/files/${mossId}`)
  },

  // Update file info
  async updateFile(mossId, updateData) {
    return api.put(`/files/${mossId}`, updateData)
  },

  // Delete file mapping
  async deleteFile(mossId) {
    return api.delete(`/files/${mossId}`)
  },

  // List files with pagination and filters
  async listFiles(params = {}) {
    const {
      skip = 0,
      limit = 20,
      fileType = null,
      createdBy = null,
      ...otherParams
    } = params
    
    const queryParams = {
      skip,
      limit,
      ...otherParams
    }
    
    if (fileType) queryParams.file_type = fileType
    if (createdBy) queryParams.created_by = createdBy
    
    return api.get('/files/', { params: queryParams })
  },

  // Search files
  async searchFiles(searchParams) {
    return api.get('/files/search/', { params: searchParams })
  },

  // Get file by OSS path
  async getFileByPath(ossPath) {
    return api.get('/files/by-path/', {
      params: { oss_path: ossPath }
    })
  },

  // Generate Moss ID
  async generateMossId(ossPath) {
    return api.post('/files/moss-id', { oss_path: ossPath })
  },

  // Get file statistics
  async getStatistics() {
    return api.get('/files/statistics/')
  }
}

// System Operations
export const systemApi = {
  // Root endpoint
  async getInfo() {
    return api.get('/')
  },

  // Health check
  async healthCheck() {
    return api.get('/health')
  },

  // Get metrics (Prometheus)
  async getMetrics() {
    return axios.get('/metrics', {
      baseURL: '',
      headers: {
        'Accept': 'text/plain'
      }
    })
  }
}

// Utility functions for common operations
export const apiUtils = {
  // Upload multiple files
  async uploadMultipleFiles(files, folderPath, createdBy = null, onProgress = null) {
    const results = []
    const total = files.length
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      
      try {
        const result = await ossApi.uploadFile(file, folderPath, createdBy)
        results.push({ success: true, file: file.name, data: result })
        
        if (onProgress) {
          onProgress({
            completed: i + 1,
            total,
            currentFile: file.name,
            percentage: Math.round(((i + 1) / total) * 100)
          })
        }
      } catch (error) {
        results.push({ success: false, file: file.name, error })
        
        if (onProgress) {
          onProgress({
            completed: i + 1,
            total,
            currentFile: file.name,
            percentage: Math.round(((i + 1) / total) * 100),
            error
          })
        }
      }
    }
    
    return results
  },

  // Delete multiple files
  async deleteMultipleFiles(mossIds, deletedBy = null, onProgress = null) {
    const results = []
    const total = mossIds.length
    
    for (let i = 0; i < mossIds.length; i++) {
      const mossId = mossIds[i]
      
      try {
        await ossApi.deleteFile(mossId, deletedBy)
        results.push({ success: true, mossId })
        
        if (onProgress) {
          onProgress({
            completed: i + 1,
            total,
            currentId: mossId,
            percentage: Math.round(((i + 1) / total) * 100)
          })
        }
      } catch (error) {
        results.push({ success: false, mossId, error })
        
        if (onProgress) {
          onProgress({
            completed: i + 1,
            total,
            currentId: mossId,
            percentage: Math.round(((i + 1) / total) * 100),
            error
          })
        }
      }
    }
    
    return results
  },

  // Get comprehensive file statistics
  async getComprehensiveStats() {
    try {
      const [fileStats, ossHealth] = await Promise.all([
        fileApi.getStatistics(),
        ossApi.checkHealth()
      ])
      
      return {
        files: fileStats,
        system: ossHealth,
        timestamp: new Date().toISOString()
      }
    } catch (error) {
      console.error('Failed to get comprehensive stats:', error)
      throw error
    }
  },

  // Download file with progress tracking
  async downloadFileWithProgress(mossId, onProgress = null) {
    try {
      // First get the download URL
      const urlResponse = await ossApi.generateUrl(mossId)
      const downloadUrl = urlResponse.url
      
      // Download with progress tracking
      const response = await axios.get(downloadUrl, {
        responseType: 'blob',
        onDownloadProgress: (progressEvent) => {
          if (onProgress && progressEvent.lengthComputable) {
            const percentage = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            )
            onProgress({
              loaded: progressEvent.loaded,
              total: progressEvent.total,
              percentage
            })
          }
        }
      })
      
      return {
        data: response.data,
        filename: urlResponse.filename || `file_${mossId}`,
        contentType: response.headers['content-type']
      }
    } catch (error) {
      console.error('Download failed:', error)
      throw error
    }
  }
}

// Export the main api instance for custom requests
export default api 