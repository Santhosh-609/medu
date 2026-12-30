import { loadEnv, defineConfig } from "@medusajs/framework/utils"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

// Local Docker runs over plain HTTP, so browsers reject a Secure session
// cookie. Production keeps the framework default (Secure).
const isLocalHttp = process.env.MEDUSA_DISABLE_SECURE_COOKIES === "true"
const env = (name: string) => process.env[name] || undefined
const razorpayWebhookSecret = env("RAZORPAY_WEBHOOK_SECRET")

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
  // Local file storage: the framework serves /static from <cwd>/static, and the
  // API runs from .medusa/server, so that directory is bind-mounted from the
  // host. Set FILE_PROVIDER=s3 to use any S3-compatible store (AWS S3, MinIO,
  // Cloudflare R2) with the S3_* variables; no code change is needed.
  modules: [
    {
      resolve: "@medusajs/medusa/file",
      options: {
        providers: [
          process.env.FILE_PROVIDER === "s3"
            ? {
                resolve: "@medusajs/medusa/file-s3",
                id: "s3",
                options: {
                  file_url: env("S3_FILE_URL"),
                  access_key_id: env("S3_ACCESS_KEY_ID"),
                  secret_access_key: env("S3_SECRET_ACCESS_KEY"),
                  session_token: env("S3_SESSION_TOKEN"),
                  authentication_method:
                    env("S3_AUTHENTICATION_METHOD") || "access-key",
                  region: env("S3_REGION"),
                  bucket: env("S3_BUCKET"),
                  endpoint: env("S3_ENDPOINT"),
                  prefix: env("S3_PREFIX"),
                  cache_control: env("S3_CACHE_CONTROL"),
                  acl: env("S3_ACL") === "false" ? false : env("S3_ACL"),
                  additional_client_config:
                    env("S3_FORCE_PATH_STYLE") === "true"
                      ? { forcePathStyle: true }
                      : undefined,
                },
              }
            : {
                resolve: "@medusajs/medusa/file-local",
                id: "local",
                options: {
                  upload_dir: "static",
                  backend_url:
                    process.env.FILE_BACKEND_URL ||
                    "http://localhost:8001/static",
                },
              },
        ],
      },
    },
    {
      resolve: "@medusajs/medusa/payment",
      options: {
        providers: [
          {
            resolve: "./src/modules/razorpay",
            id: "razorpay",
            options: {
              key_id: env("RAZORPAY_KEY_ID"),
              key_secret: env("RAZORPAY_KEY_SECRET"),
              webhook_secret: razorpayWebhookSecret,
              auto_capture: env("RAZORPAY_AUTO_CAPTURE") !== "false",
              razorpay_account: env("RAZORPAY_ACCOUNT"),
            },
          },
        ],
      },
    },
    {
      resolve: "./src/modules/razorpay-webhook",
      options: {
        webhook_secret: razorpayWebhookSecret,
      },
    },
  ],
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    // Used by the Docker Compose stack (REDIS_URL is set to the redis service).
    // When unset (host `bun run dev` without local Redis), Medusa falls back to
    // its in-memory modules, which is fine for a single local process.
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
