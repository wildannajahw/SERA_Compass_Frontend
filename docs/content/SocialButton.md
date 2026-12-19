# SocialButton

Sign-in buttons for identity providers (Google, Apple, Facebook, X, Figma, Dribbble).

- `SocialButton` (`social`, `variant` `brand` / `color` / `gray`, `size`, `href` or `onPress`), label as children: "Continue with Google".
- **Google, Facebook, X, Figma and Dribbble** use each provider's own mark, taken unchanged from the brand kit it publishes for this use. Marks drawn in fixed colors are files in `src/components/ui/base/buttons/social-logos/`; one-color marks are inlined in `social-logos.tsx`.
- **Apple is Apple's own button.** Inside an `AppleSignInProvider`, `social="apple"` hands off to `AppleSignInButton`, because Apple's artwork cannot ship in this repo: the license on its download covers mock-ups of software for Apple's operating systems and forbids embedding, extracting, modifying or redistributing the mark. Apple then draws its own surface and wording, so `variant` only chooses between Apple's two colors, `children` is Apple's to decide, and `href` does not apply. A page can hold one. Outside a provider, `social="apple"` is the neutral initial in a ring, which is what these pages show.
- A mark whose colors its provider fixes is drawn as an image, so nothing recolors it; Google's G stays full color in every variant for that reason. A mark its provider draws in one color is inlined and follows `currentColor`, so `variant="gray"` can tint it and it can go white on a brand surface.
- Each provider sets rules for its mark that code cannot enforce. Dribbble's media kit asks that its logo not brand another application. Check each provider's terms before launch.
- Each provider's guidelines also set the wording and the minimum size for its button. Check them before shipping a sign-in screen.
