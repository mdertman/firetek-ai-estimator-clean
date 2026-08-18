# Browser Acceptance Gate — Controlled Core 1.0.0

Run **Browser Diagnostics** first. If any check fails, stop.

If diagnostics pass, manually verify only these interactions:

1. Select `Square footage / building information`, then deselect it. It must remain off.
2. Enter square footage with that checkbox off. The checkbox must remain off.
3. Start New Estimate. Estimator must be blank and source selections must be zero.
4. Enter Customer, Project Name, and select Jon. Estimate name must end in `JO`.
5. Enter 13 Smoke, 2 Heat. Recalculate. Detector Bases must be 15 EA.
6. Turn on New FACP. Batteries must be 2 EA.
7. Enter 30 applicable devices total with New FACP. PP labor must be 46 h.
8. Enter 120 applicable devices total. Design hours must be 56 h.
9. Set Occupancy B; simulate AI A-3; Keep B. B must remain current and review must show Resolved.
10. Save Draft, Start New Estimate, Reload Saved Draft. The saved state must return.

This is a short gate, not a full FireTek acceptance test.
