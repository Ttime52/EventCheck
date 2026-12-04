# F-06/F-07 summary regression verification

**Date:** 2026-12-04 (Asia/Bangkok)  
**Tested source commit:** `20824c5b7ee09fcb3e94999a3d3f790b3f148fd2`  
**Command:** `npm.cmd run test:e2e`  
**Result:** PASS, 30/30 Playwright tests; 0 failed, 0 skipped, 0 not run. Server build passed as part of the command.

The three obsolete “Total registration records” assertions in F-06 and F-07 now check F-08's displayed capacity and attendance rate. Active, cancelled, remaining-seat, checked-in, and not-checked-in assertions remain. F-06 still checks two registration history rows, cancellation and re-registration, the persisted Attendance row, reload, and participant history. F-07 still checks two cancelled history rows, check-in lifecycle, and participant attendance after reload. The F-07 recovery tests target the metrics status element precisely; the retry test waits for the attendance request and error recovery.

The first full run after the metric change reported 22 passed, 1 failed, and 7 not run. The failure was a strict locator ambiguity between the F-08 summary section and its metrics status. The next run reported 22 passed, 1 failed, and 7 not run because the retry test observed the independent summary before the attendance request. A third run reached the retry request but failed an incorrect “Not Checked In” expectation for an already checked-in fixture (22 passed, 1 failed, 7 not run). After correcting that recovery expectation, the full suite passed 30/30 on the source commit above. These prior failures are resolved; they are not counted as passing evidence.

This run verifies the existing F-06/F-07 browser scenarios against the F-08 panel. It does not claim completion of the separate F-08 lifecycle, concurrent-snapshot, manual viewport, or feature-acceptance work listed in [FD-01 completion](fd-01-completion.md).
