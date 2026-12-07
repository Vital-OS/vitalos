# Focus Pet

Focus Pet gives VitalOS clients a small character that reacts to how they care for themselves. Pip lives in a handheld-style room and appears when the client reaches for a distracting app during a commitment they chose. A completed workout earns a victory hop. On a rest day, Pip can nap.

Brainrot inspired the combination of a pet and a timely interruption. In VitalOS, movement, food, relaxation, and reflection can eventually give the pet something to respond to. Start with training so the first decision is easy to understand and the pet can react to something the client already does.

## First client trial

Choose one Android app, such as Instagram, and the days on which it should wait until after training.

- Opening the chosen app before training brings up Pip with **Start workout**, **Skip today**, and **Back**.
- A completed Fitness session on the phone releases the restriction for the local day. **Skip today** releases it too, including on an unplanned rest day.
- Pip celebrates the completed session. Choosing to skip keeps the tone friendly.
- Smart Log may help record training after client confirmation. An AI draft alone has no effect on access.

In the trial, check whether clients understand why Pip appears, can reach their workout in one tap, and feel comfortable choosing a rest day. On Android, verify that completion releases the rule offline and that the rule behaves correctly after midnight, an app restart, or permission revocation.

## Continue from the prototype

1. **Finish the overlay.** Headless Chromium confirmed the idle display, the Instagram dialog, and the post-workout celebration. The `gb-boot` entrance and 18/38 px corners carry over from Fitness. For the next visual pass, bring the gray casing, dark bezel, green LCD, and controls from [AuthGateModal](../apps/fitness/src/components/AuthGateModal.jsx) into the dialog so Pip appears inside the overlay. Click **Skip today** in a browser during that pass.
2. **Confirm Matthias’s Shell origin.** Build a separate sideloaded debug APK with its own Android application ID. It should open the VitalOS Shell Matthias already uses. Verify that URL and account before wiring the launcher. The [existing TWA configuration](../prod/platforms/fitness-twa/apps.json) points `at.vitalos.twa`, Fuel, 6Pack, and Skills at the Store Product Shell on `vitalos-prod.web.app`.
3. **Connect a saved workout to the Android rule.** Trace Fitness’s normal completion flow and verify which event confirms a saved session. Pass the minimum completion state into the pilot package. Its native Android component handles the opt-in Instagram intervention and local-day release while the Shell supplies the workout flow. Test permission setup, workout return, offline release, and **Skip today** on Matthias’s device. The pilot has its own build and sideload path. The current Store app and TWA release configs are outside this pilot.

The first slice is complete when a client can set one rule, encounter Pip when opening the chosen app, finish a real workout, and open the app again that day.
