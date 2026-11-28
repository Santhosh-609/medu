import { Text, clx } from "@modules/common/components/ui"
import { useAsyncData } from "@/lib/use-async"
import { VariantPrice } from "types/global"

async function loadPreviewPrice({ price }: { price: VariantPrice }) {
  return { price }
}

export default function PreviewPrice(props: { price: VariantPrice }) {
  const { data } = useAsyncData(() => loadPreviewPrice(props), [
    props.price?.price_type,
    props.price?.calculated_price,
    props.price?.original_price,
  ])

  if (data === undefined) {
    return null
  }

  const { price } = data

  if (!price) {
    return null
  }

  return (
    <>
      {price.price_type === "sale" && (
        <Text
          className="line-through text-ui-fg-muted"
          data-testid="original-price"
        >
          {price.original_price}
        </Text>
      )}
      <Text
        className={clx("text-ui-fg-muted", {
          "text-ui-fg-interactive": price.price_type === "sale",
        })}
        data-testid="price"
      >
        {price.calculated_price}
      </Text>
    </>
  )
}
