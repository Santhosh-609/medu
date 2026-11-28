import { loadEnv, defineConfig } from "@medusajs/framework/utils"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

// Local Docker runs over plain HTTP, so browsers reject a Secure session
// cookie. Production keeps the framework default (Secure).
const isLocalHttp = process.env.MEDUSA_DISABLE_SECURE_COOKIES === "true"

/**
 * Small Vite plugin applied only to the Medusa Admin build. It changes the
 * browser-visible title without copying or modifying any upstream Medusa
 * source, so Medusa upgrades only need this list reviewed.
 */
const adminBranding = () => ({
  name: "scaper-choice-admin-branding",
  transformIndexHtml(html: string) {
    const title = "<title>Scaper Choice Admin</title>"
    return /<title>/i.test(html)
      ? html.replace(/<title>[\s\S]*?<\/title>/i, title)
      : html.replace(/<\/head>/i, `    ${title}\n  </head>`)
  },
})

module.exports = defineConfig({
  admin: {
    path: "/app",
    vite: (config) => ({
      ...config,
      plugins: [...(config.plugins ?? []), adminBranding()],
    }),
  },
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    redisUrl: process.env.REDIS_URL,
    cookieOptions: isLocalHttp ? { secure: false } : undefined,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    },
  },
})
