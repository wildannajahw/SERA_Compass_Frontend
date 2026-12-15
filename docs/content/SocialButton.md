# SocialButton

Sign-in buttons for identity providers (Google, Apple, Facebook, X, Figma, Dribbble).

- `SocialButton` (`social`, `variant` `brand` / `color` / `gray`, `size`, `href` or `onPress`), label as children: "Continue with Google".
- **Google, Facebook, X, Figma and Dribbble** use each provider's own mark, taken unchanged from the brand kit it publishes for this use. Marks drawn in fixed colors are files in `src/components/ui/base/buttons/social-logos/`; one-color marks are inlined in `social-logos.tsx`.
- **Apple stays a placeholder**: a neutral initial in a ring. Apple publishes the mark at [Apple Design Resources](https://developer.apple.com/design/resources/), but the license on that download covers mock-ups of software running on Apple's own operating systems and forbids embedding, extracting, modifying or redistributing the artwork. A web component library does all four, so the mark is not in this repo and should not be added. For a real Sign in with Apple button, use `AppleSignInButton`, which renders Apple's own button from Apple's servers; `social="apple"` here is for layout and for providers you brand yourself.
- A mark whose colors its provider fixes is drawn as an image, so nothing recolors it; Google's G stays full color in every variant for that reason. A mark its provider draws in one color is inlined and follows `currentColor`, so `variant="gray"` can tint it and it can go white on a brand surface.
- Each provider sets rules for its mark that code cannot enforce. Dribbble's media kit asks that its logo not brand another application. Check each provider's terms before launch.
- Each provider's guidelines also set the wording and the minimum size for its button. Check them before shipping a sign-in screen.
