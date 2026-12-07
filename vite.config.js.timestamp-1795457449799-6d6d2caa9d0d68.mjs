// vite.config.js
import { fileURLToPath, URL } from "url";
import react from "file:///R:/Tinkro%20Startup/Tinkro%20Latest/node_modules/.pnpm/@vitejs+plugin-react@4.7.0_vite@5.4.21_@types+node@20.19.37_/node_modules/@vitejs/plugin-react/dist/index.js";
import { defineConfig } from "file:///R:/Tinkro%20Startup/Tinkro%20Latest/node_modules/.pnpm/vite@5.4.21_@types+node@20.19.37/node_modules/vite/dist/node/index.js";
import environment from "file:///R:/Tinkro%20Startup/Tinkro%20Latest/node_modules/.pnpm/vite-plugin-environment@1.1_8dcf57fc02415972e5da416f08bda28d/node_modules/vite-plugin-environment/dist/index.js";
import viteImagemin from "file:///R:/Tinkro%20Startup/Tinkro%20Latest/node_modules/.pnpm/vite-plugin-imagemin@0.6.1_vite@5.4.21_@types+node@20.19.37_/node_modules/vite-plugin-imagemin/dist/index.mjs";
var __vite_injected_original_import_meta_url = "file:///R:/Tinkro%20Startup/Tinkro%20Latest/src/frontend/vite.config.js";
var ii_url = "https://identity.internetcomputer.org/";
process.env.II_URL = process.env.II_URL || ii_url;
process.env.STORAGE_GATEWAY_URL = process.env.STORAGE_GATEWAY_URL || "https://blob.caffeine.ai";
var vite_config_default = defineConfig({
  logLevel: "info",
  build: {
    emptyOutDir: true,
    sourcemap: false,
    minify: "esbuild",
    target: "es2018",
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (/node_modules\/(@firebase|firebase)\//.test(id)) return "vendor-firebase";
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return "vendor-react";
        }
      }
    }
  },
  css: {
    postcss: "./postcss.config.js"
  },
  optimizeDeps: {
    esbuildOptions: {
      define: {
        global: "globalThis"
      }
    }
  },
  esbuild: {
    drop: ["console", "debugger"]
  },
  server: {
    proxy: {
      "/api": {
        target: "https://tinkro.in",
        changeOrigin: true
      }
    }
  },
  plugins: [
    environment("all", { prefix: "VITE_" }),
    environment("all", { prefix: "CANISTER_" }),
    environment("all", { prefix: "DFX_" }),
    environment(["II_URL"]),
    environment(["STORAGE_GATEWAY_URL"]),
    react(),
    viteImagemin({
      gifsicle: {
        optimizationLevel: 3,
        interlaced: false
      },
      optipng: {
        optimizationLevel: 5
      },
      mozjpeg: {
        quality: 88
      },
      pngquant: {
        quality: [0.85, 0.95],
        speed: 2
      },
      svgo: {
        plugins: [
          { name: "removeViewBox", active: false },
          { name: "removeEmptyAttrs", active: false }
        ]
      },
      webp: {
        quality: 88
      }
    })
    // sitemap({
    //   hostname: "https://tinkro.in",
    // }),
  ],
  resolve: {
    alias: [
      {
        find: "declarations",
        replacement: fileURLToPath(
          new URL("../declarations", __vite_injected_original_import_meta_url)
        )
      },
      {
        find: "@",
        replacement: fileURLToPath(new URL("./src", __vite_injected_original_import_meta_url))
      }
    ],
    dedupe: ["@dfinity/agent"]
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcuanMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJSOlxcXFxUaW5rcm8gU3RhcnR1cFxcXFxUaW5rcm8gTGF0ZXN0XFxcXHNyY1xcXFxmcm9udGVuZFwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiUjpcXFxcVGlua3JvIFN0YXJ0dXBcXFxcVGlua3JvIExhdGVzdFxcXFxzcmNcXFxcZnJvbnRlbmRcXFxcdml0ZS5jb25maWcuanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL1I6L1RpbmtybyUyMFN0YXJ0dXAvVGlua3JvJTIwTGF0ZXN0L3NyYy9mcm9udGVuZC92aXRlLmNvbmZpZy5qc1wiO1xyXG5pbXBvcnQgeyBmaWxlVVJMVG9QYXRoLCBVUkwgfSBmcm9tIFwidXJsXCI7XHJcbmltcG9ydCByZWFjdCBmcm9tIFwiQHZpdGVqcy9wbHVnaW4tcmVhY3RcIjtcclxuaW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSBcInZpdGVcIjtcclxuaW1wb3J0IGVudmlyb25tZW50IGZyb20gXCJ2aXRlLXBsdWdpbi1lbnZpcm9ubWVudFwiO1xyXG5pbXBvcnQgdml0ZUltYWdlbWluIGZyb20gXCJ2aXRlLXBsdWdpbi1pbWFnZW1pblwiO1xyXG4vLyBpbXBvcnQgc2l0ZW1hcCBmcm9tIFwidml0ZS1wbHVnaW4tc2l0ZW1hcFwiO1xyXG5cclxuY29uc3QgaWlfdXJsID0gXCJodHRwczovL2lkZW50aXR5LmludGVybmV0Y29tcHV0ZXIub3JnL1wiO1xyXG5cclxucHJvY2Vzcy5lbnYuSUlfVVJMID0gcHJvY2Vzcy5lbnYuSUlfVVJMIHx8IGlpX3VybDtcclxuXHJcbnByb2Nlc3MuZW52LlNUT1JBR0VfR0FURVdBWV9VUkwgPVxyXG4gIHByb2Nlc3MuZW52LlNUT1JBR0VfR0FURVdBWV9VUkwgfHwgXCJodHRwczovL2Jsb2IuY2FmZmVpbmUuYWlcIjtcclxuXHJcbmV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbmZpZyh7XHJcbiAgbG9nTGV2ZWw6IFwiaW5mb1wiLFxyXG5cclxuICBidWlsZDoge1xyXG4gICAgZW1wdHlPdXREaXI6IHRydWUsXHJcbiAgICBzb3VyY2VtYXA6IGZhbHNlLFxyXG4gICAgbWluaWZ5OiBcImVzYnVpbGRcIixcclxuICAgIHRhcmdldDogXCJlczIwMThcIixcclxuICAgIGNzc0NvZGVTcGxpdDogdHJ1ZSxcclxuICAgIHJvbGx1cE9wdGlvbnM6IHtcclxuICAgICAgb3V0cHV0OiB7XHJcbiAgICAgICAgbWFudWFsQ2h1bmtzKGlkKSB7XHJcbiAgICAgICAgICBpZiAoIWlkLmluY2x1ZGVzKFwibm9kZV9tb2R1bGVzXCIpKSByZXR1cm47XHJcbiAgICAgICAgICBpZiAoL25vZGVfbW9kdWxlc1xcLyhAZmlyZWJhc2V8ZmlyZWJhc2UpXFwvLy50ZXN0KGlkKSkgcmV0dXJuIFwidmVuZG9yLWZpcmViYXNlXCI7XHJcbiAgICAgICAgICBpZiAoL25vZGVfbW9kdWxlc1xcLyhyZWFjdHxyZWFjdC1kb218c2NoZWR1bGVyKVxcLy8udGVzdChpZCkpIHJldHVybiBcInZlbmRvci1yZWFjdFwiO1xyXG4gICAgICAgIH0sXHJcbiAgICAgIH0sXHJcbiAgICB9LFxyXG4gIH0sXHJcblxyXG4gIGNzczoge1xyXG4gICAgcG9zdGNzczogXCIuL3Bvc3Rjc3MuY29uZmlnLmpzXCIsXHJcbiAgfSxcclxuXHJcbiAgb3B0aW1pemVEZXBzOiB7XHJcbiAgICBlc2J1aWxkT3B0aW9uczoge1xyXG4gICAgICBkZWZpbmU6IHtcclxuICAgICAgICBnbG9iYWw6IFwiZ2xvYmFsVGhpc1wiLFxyXG4gICAgICB9LFxyXG4gICAgfSxcclxuICB9LFxyXG5cclxuICBlc2J1aWxkOiB7XHJcbiAgICBkcm9wOiBbXCJjb25zb2xlXCIsIFwiZGVidWdnZXJcIl0sXHJcbiAgfSxcclxuXHJcbiAgc2VydmVyOiB7XHJcbiAgICBwcm94eToge1xyXG4gICAgICBcIi9hcGlcIjoge1xyXG4gICAgICAgIHRhcmdldDogXCJodHRwczovL3Rpbmtyby5pblwiLFxyXG4gICAgICAgIGNoYW5nZU9yaWdpbjogdHJ1ZSxcclxuICAgICAgfSxcclxuICAgIH0sXHJcbiAgfSxcclxuXHJcbiAgcGx1Z2luczogW1xyXG4gICAgZW52aXJvbm1lbnQoXCJhbGxcIiwgeyBwcmVmaXg6IFwiVklURV9cIiB9KSxcclxuICAgIGVudmlyb25tZW50KFwiYWxsXCIsIHsgcHJlZml4OiBcIkNBTklTVEVSX1wiIH0pLFxyXG4gICAgZW52aXJvbm1lbnQoXCJhbGxcIiwgeyBwcmVmaXg6IFwiREZYX1wiIH0pLFxyXG4gICAgZW52aXJvbm1lbnQoW1wiSUlfVVJMXCJdKSxcclxuICAgIGVudmlyb25tZW50KFtcIlNUT1JBR0VfR0FURVdBWV9VUkxcIl0pLFxyXG5cclxuICAgIHJlYWN0KCksXHJcblxyXG4gICAgdml0ZUltYWdlbWluKHtcclxuICAgICAgZ2lmc2ljbGU6IHtcclxuICAgICAgICBvcHRpbWl6YXRpb25MZXZlbDogMyxcclxuICAgICAgICBpbnRlcmxhY2VkOiBmYWxzZSxcclxuICAgICAgfSxcclxuICAgICAgb3B0aXBuZzoge1xyXG4gICAgICAgIG9wdGltaXphdGlvbkxldmVsOiA1LFxyXG4gICAgICB9LFxyXG4gICAgICBtb3pqcGVnOiB7XHJcbiAgICAgICAgcXVhbGl0eTogODgsXHJcbiAgICAgIH0sXHJcbiAgICAgIHBuZ3F1YW50OiB7XHJcbiAgICAgICAgcXVhbGl0eTogWzAuODUsIDAuOTVdLFxyXG4gICAgICAgIHNwZWVkOiAyLFxyXG4gICAgICB9LFxyXG4gICAgICBzdmdvOiB7XHJcbiAgICAgICAgcGx1Z2luczogW1xyXG4gICAgICAgICAgeyBuYW1lOiBcInJlbW92ZVZpZXdCb3hcIiwgYWN0aXZlOiBmYWxzZSB9LFxyXG4gICAgICAgICAgeyBuYW1lOiBcInJlbW92ZUVtcHR5QXR0cnNcIiwgYWN0aXZlOiBmYWxzZSB9LFxyXG4gICAgICAgIF0sXHJcbiAgICAgIH0sXHJcbiAgICAgIHdlYnA6IHtcclxuICAgICAgICBxdWFsaXR5OiA4OCxcclxuICAgICAgfSxcclxuICAgIH0pLFxyXG5cclxuICAgIC8vIHNpdGVtYXAoe1xyXG4gICAgLy8gICBob3N0bmFtZTogXCJodHRwczovL3Rpbmtyby5pblwiLFxyXG4gICAgLy8gfSksXHJcbiAgXSxcclxuXHJcbiAgcmVzb2x2ZToge1xyXG4gICAgYWxpYXM6IFtcclxuICAgICAge1xyXG4gICAgICAgIGZpbmQ6IFwiZGVjbGFyYXRpb25zXCIsXHJcbiAgICAgICAgcmVwbGFjZW1lbnQ6IGZpbGVVUkxUb1BhdGgoXHJcbiAgICAgICAgICBuZXcgVVJMKFwiLi4vZGVjbGFyYXRpb25zXCIsIGltcG9ydC5tZXRhLnVybClcclxuICAgICAgICApLFxyXG4gICAgICB9LFxyXG4gICAgICB7XHJcbiAgICAgICAgZmluZDogXCJAXCIsXHJcbiAgICAgICAgcmVwbGFjZW1lbnQ6IGZpbGVVUkxUb1BhdGgobmV3IFVSTChcIi4vc3JjXCIsIGltcG9ydC5tZXRhLnVybCkpLFxyXG4gICAgICB9LFxyXG4gICAgXSxcclxuXHJcbiAgICBkZWR1cGU6IFtcIkBkZmluaXR5L2FnZW50XCJdLFxyXG4gIH0sXHJcbn0pOyJdLAogICJtYXBwaW5ncyI6ICI7QUFDQSxTQUFTLGVBQWUsV0FBVztBQUNuQyxPQUFPLFdBQVc7QUFDbEIsU0FBUyxvQkFBb0I7QUFDN0IsT0FBTyxpQkFBaUI7QUFDeEIsT0FBTyxrQkFBa0I7QUFMZ0wsSUFBTSwyQ0FBMkM7QUFRMVAsSUFBTSxTQUFTO0FBRWYsUUFBUSxJQUFJLFNBQVMsUUFBUSxJQUFJLFVBQVU7QUFFM0MsUUFBUSxJQUFJLHNCQUNWLFFBQVEsSUFBSSx1QkFBdUI7QUFFckMsSUFBTyxzQkFBUSxhQUFhO0FBQUEsRUFDMUIsVUFBVTtBQUFBLEVBRVYsT0FBTztBQUFBLElBQ0wsYUFBYTtBQUFBLElBQ2IsV0FBVztBQUFBLElBQ1gsUUFBUTtBQUFBLElBQ1IsUUFBUTtBQUFBLElBQ1IsY0FBYztBQUFBLElBQ2QsZUFBZTtBQUFBLE1BQ2IsUUFBUTtBQUFBLFFBQ04sYUFBYSxJQUFJO0FBQ2YsY0FBSSxDQUFDLEdBQUcsU0FBUyxjQUFjLEVBQUc7QUFDbEMsY0FBSSx1Q0FBdUMsS0FBSyxFQUFFLEVBQUcsUUFBTztBQUM1RCxjQUFJLDhDQUE4QyxLQUFLLEVBQUUsRUFBRyxRQUFPO0FBQUEsUUFDckU7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFBQSxFQUVBLEtBQUs7QUFBQSxJQUNILFNBQVM7QUFBQSxFQUNYO0FBQUEsRUFFQSxjQUFjO0FBQUEsSUFDWixnQkFBZ0I7QUFBQSxNQUNkLFFBQVE7QUFBQSxRQUNOLFFBQVE7QUFBQSxNQUNWO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFBQSxFQUVBLFNBQVM7QUFBQSxJQUNQLE1BQU0sQ0FBQyxXQUFXLFVBQVU7QUFBQSxFQUM5QjtBQUFBLEVBRUEsUUFBUTtBQUFBLElBQ04sT0FBTztBQUFBLE1BQ0wsUUFBUTtBQUFBLFFBQ04sUUFBUTtBQUFBLFFBQ1IsY0FBYztBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFBQSxFQUVBLFNBQVM7QUFBQSxJQUNQLFlBQVksT0FBTyxFQUFFLFFBQVEsUUFBUSxDQUFDO0FBQUEsSUFDdEMsWUFBWSxPQUFPLEVBQUUsUUFBUSxZQUFZLENBQUM7QUFBQSxJQUMxQyxZQUFZLE9BQU8sRUFBRSxRQUFRLE9BQU8sQ0FBQztBQUFBLElBQ3JDLFlBQVksQ0FBQyxRQUFRLENBQUM7QUFBQSxJQUN0QixZQUFZLENBQUMscUJBQXFCLENBQUM7QUFBQSxJQUVuQyxNQUFNO0FBQUEsSUFFTixhQUFhO0FBQUEsTUFDWCxVQUFVO0FBQUEsUUFDUixtQkFBbUI7QUFBQSxRQUNuQixZQUFZO0FBQUEsTUFDZDtBQUFBLE1BQ0EsU0FBUztBQUFBLFFBQ1AsbUJBQW1CO0FBQUEsTUFDckI7QUFBQSxNQUNBLFNBQVM7QUFBQSxRQUNQLFNBQVM7QUFBQSxNQUNYO0FBQUEsTUFDQSxVQUFVO0FBQUEsUUFDUixTQUFTLENBQUMsTUFBTSxJQUFJO0FBQUEsUUFDcEIsT0FBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLE1BQU07QUFBQSxRQUNKLFNBQVM7QUFBQSxVQUNQLEVBQUUsTUFBTSxpQkFBaUIsUUFBUSxNQUFNO0FBQUEsVUFDdkMsRUFBRSxNQUFNLG9CQUFvQixRQUFRLE1BQU07QUFBQSxRQUM1QztBQUFBLE1BQ0Y7QUFBQSxNQUNBLE1BQU07QUFBQSxRQUNKLFNBQVM7QUFBQSxNQUNYO0FBQUEsSUFDRixDQUFDO0FBQUE7QUFBQTtBQUFBO0FBQUEsRUFLSDtBQUFBLEVBRUEsU0FBUztBQUFBLElBQ1AsT0FBTztBQUFBLE1BQ0w7QUFBQSxRQUNFLE1BQU07QUFBQSxRQUNOLGFBQWE7QUFBQSxVQUNYLElBQUksSUFBSSxtQkFBbUIsd0NBQWU7QUFBQSxRQUM1QztBQUFBLE1BQ0Y7QUFBQSxNQUNBO0FBQUEsUUFDRSxNQUFNO0FBQUEsUUFDTixhQUFhLGNBQWMsSUFBSSxJQUFJLFNBQVMsd0NBQWUsQ0FBQztBQUFBLE1BQzlEO0FBQUEsSUFDRjtBQUFBLElBRUEsUUFBUSxDQUFDLGdCQUFnQjtBQUFBLEVBQzNCO0FBQ0YsQ0FBQzsiLAogICJuYW1lcyI6IFtdCn0K
