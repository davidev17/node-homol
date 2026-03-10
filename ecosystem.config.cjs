module.exports = {
  apps: [
    {
      name: "image-viewer",
      script: "./server.js",
      instances: "max",
      exec_mode: "cluster",
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: "production",
        PORT: 3000,
        UPLOADS_DIR: "./uploads"
      }
    }
  ]
};