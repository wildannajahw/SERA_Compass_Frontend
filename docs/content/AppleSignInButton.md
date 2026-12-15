# AppleSignInButton

The Sign in with Apple button, drawn by Apple's own script. Use `SocialButton` for every other provider.

- `AppleSignInButton` (`clientId`, `redirectURI`, `color` `black` / `white`, `hasBorder`, `label` `sign in` / `continue` / `sign up`, `scope`, `state`, `nonce`, `onSuccess`, `onError`).
- **Why this is not a `SocialButton`.** Apple's artwork cannot ship in this repo: the license on [Apple Design Resources](https://developer.apple.com/design/resources/) covers mock-ups of software for Apple's own operating systems and forbids embedding, extracting, modifying or redistributing the mark. [Sign in with Apple JS](https://developer.apple.com/documentation/signinwithapple/displaying-sign-in-with-apple-buttons-on-the-web) draws Apple's button from Apple's servers instead, so Compass redistributes nothing.
- **Apple owns how it looks.** It takes Apple's two colors and three labels, and Apple's own sizes in px rather than the app's rem scale. It will not match `SocialButton`'s variants, and it should not be made to.
- **It needs real credentials.** `clientId` is a Services ID from an Apple developer account and `redirectURI` must be an https return URL registered against it. Apple draws the button without them but refuses the sign-in, so in Compass today it is a working button in front of a sign-in that cannot complete.
- `onSuccess` switches Apple to a popup and hands you the token in the browser. Without it Apple posts to `redirectURI`, which a server has to handle; the token is only trustworthy once a server has verified it.
- **One per page.** Apple's script draws into an element with the id `appleid-signin` and no other, so a second `AppleSignInButton` renders nothing rather than taking the id from the first. A sign-in screen needs one.
- It loads a script from `appleid.cdn-apple.com` the first time one of these renders, once per page. Offline, or behind a content policy that blocks Apple, the button stays empty rather than throwing.
