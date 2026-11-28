import { acceptTransferRequest } from "@lib/data/orders"
import { Heading, Text } from "@modules/common/components/ui"
import TransferImage from "@modules/order/components/transfer-image"
import { useParams } from "next/navigation"
import { useAsyncData } from "@/lib/use-async"

type TransferResponse = Awaited<ReturnType<typeof acceptTransferRequest>>

async function loadAcceptTransfer(id: string, token: string): Promise<TransferResponse> {
  return acceptTransferRequest(id, token)
}

export default function TransferPage() {
  const { id, token } = useParams<{ countryCode: string; id: string; token: string }>()
  const { data, loading } = useAsyncData(() => loadAcceptTransfer(id, token), [id, token])

  if (loading || !data) return <div className="content-container py-20" />

  const { success, error } = data

  return (
    <div className="flex flex-col gap-y-4 items-start w-2/5 mx-auto mt-10 mb-20">
      <TransferImage />
      <div className="flex flex-col gap-y-6">
        {success && (
          <>
            <Heading level="h1" className="text-xl text-zinc-900">
              Order transfered!
            </Heading>
            <Text className="text-zinc-600">
              Order {id} has been successfully transfered to the new owner.
            </Text>
          </>
        )}
        {!success && (
          <>
            <Text className="text-zinc-600">
              There was an error accepting the transfer. Please try again.
            </Text>
            {error && (
              <Text className="text-red-500">Error message: {error}</Text>
            )}
          </>
        )}
      </div>
    </div>
  )
}
