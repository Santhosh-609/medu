import LoginTemplate from "@modules/account/templates/login-template"
import { usePageMeta } from "@/lib/use-page-meta"

export default function Login() {
  usePageMeta({
    title: "Sign in",
    description: "Sign in to your Scaper Choice account.",
  })

  return <LoginTemplate />
}
