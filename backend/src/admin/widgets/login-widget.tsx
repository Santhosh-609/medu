import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { Button, Heading, Hint, Input, Text } from "@medusajs/ui"
import { useState } from "react"

import blackLogo from "../assets/scaper-choice-black.svg"
import whiteLogo from "../assets/scaper-choice-white.svg"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const LoginWidget = () => {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!EMAIL_PATTERN.test(email.trim())) {
      setError("Email must be a valid email address.")
      return
    }
    if (!password) {
      setError("Password is required.")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      const tokenResponse = await fetch("/auth/user/emailpass", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email: email.trim(), password }),
        credentials: "include",
      })
      const tokenData = await tokenResponse.json().catch(() => ({}))

      if (!tokenResponse.ok) {
        if (tokenResponse.status === 401) {
          throw new Error("Invalid email or password.")
        }
        throw new Error(
          tokenData.message || `Unable to sign in (${tokenResponse.status})`
        )
      }

      const token = typeof tokenData?.token === "string" ? tokenData.token : ""

      if (!token) {
        throw new Error("The server did not return an authentication token.")
      }

      const sessionResponse = await fetch("/auth/session", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        credentials: "include",
      })

      if (!sessionResponse.ok) {
        const sessionData = await sessionResponse.json().catch(() => ({}))
        throw new Error(
          sessionData.message ||
            `Unable to start a session (${sessionResponse.status})`
        )
      }

      window.location.assign("/app")
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to sign in. Please try again."
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      id="scaper-login-overlay"
      className="flex min-h-dvh w-dvw items-center justify-center bg-ui-bg-subtle"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2147483647,
        overflowY: "auto",
      }}
    >
      <div className="m-4 flex w-full max-w-[280px] flex-col items-center">
        <picture
          className="mb-6 flex items-center justify-center"
          aria-label="Scaper Choice"
        >
          <source media="(prefers-color-scheme: dark)" srcSet={whiteLogo} />
          <img
            src={blackLogo}
            alt="Scaper Choice"
            className="h-auto w-[190px] max-w-full object-contain"
          />
        </picture>

        <div className="mb-6 flex flex-col items-center gap-y-1">
          <Heading>Welcome Venky</Heading>
          <Text size="small" className="text-center text-ui-fg-subtle">
            Sign in to access the account area
          </Text>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex w-full flex-col gap-y-6"
        >
          <div className="flex flex-col gap-y-3">
            <Input
              autoComplete="email"
              placeholder="Email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setError("")
              }}
              className="bg-ui-bg-field-component"
            />
            <Input
              type="password"
              autoComplete="current-password"
              placeholder="Password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                setError("")
              }}
              className="bg-ui-bg-field-component"
            />
          </div>

          {error && (
            <div className="text-center">
              <Hint className="inline-flex" variant="error">
                {error}
              </Hint>
            </div>
          )}

          <Button className="w-full" type="submit" isLoading={isLoading}>
            Continue with Email
          </Button>
        </form>

        <span className="txt-small my-6 text-ui-fg-muted">
          Forgot password? -{" "}
          <a
            href="/reset-password"
            className="font-medium text-ui-fg-interactive outline-hidden transition-fg hover:text-ui-fg-interactive-hover focus-visible:text-ui-fg-interactive-hover"
          >
            Reset
          </a>
        </span>
      </div>
    </div>
  )
}

export const config = defineWidgetConfig({
  zone: "login.before",
})

export default LoginWidget
