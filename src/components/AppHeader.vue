<template>
  <header class="app-header">
    <div class="header-content">
      <router-link to="/" class="logo">
        <div class="logo-icon">M</div>
        <span>Moss</span>
      </router-link>
      
      <nav class="nav-menu">
        <router-link to="/" class="nav-link">Dashboard</router-link>
        <router-link to="/files" class="nav-link">Files</router-link>
        <router-link to="/statistics" class="nav-link">Statistics</router-link>
      </nav>
      
      <div class="status-indicator">
        <div class="status-dot"></div>
        <span>Online</span>
      </div>
    </div>
  </header>
</template>

<script>
export default {
  name: 'AppHeader'
}
</script> 