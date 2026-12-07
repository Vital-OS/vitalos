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

1. **Try the interaction.** Open [index.html](./index.html) and walk through opening Instagram, starting and finishing training, going back, and skipping. Compare the overlay on a phone with the Fitness [AuthGateModal](../apps/fitness/src/components/AuthGateModal.jsx). The prototype borrows its `gb-boot` entrance and 18 px shell with a 38 px bottom-right corner. Workout completion and app access are simulated.
2. **Connect one real completion signal.** Trace Fitness's normal session completion path and feed its saved local completion into the pet. Use that same signal for the future native rule, with an explicit choice about which sessions qualify.
3. **Prove the Android intervention.** Prototype the opt-in rule in VitalOS's Capacitor Android app. Keep the chosen app, rule, and local completion state on the phone. Check the user-granted permission, return to the workout, and release after completion on a physical device. A Play release using AccessibilityService would require Google's permission declaration and review.

The first slice is complete when a client can set one rule, encounter Pip when opening the chosen app, finish a real workout, and open the app again that day.
