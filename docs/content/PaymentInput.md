# PaymentInput

A card-number field that formats as you type and shows the detected card network.

- `PaymentInput` (`label`, `hint`, `value` / `defaultValue` / `onChange`, `maxLength`).
- **Network marks are placeholders** (a neutral card with the network's name). Replace the exports in `src/components/ui/foundations/payment-icons.tsx` with the official marks from each network's brand center before launch.
- Never store raw card numbers; send them straight to your payment provider's SDK.
