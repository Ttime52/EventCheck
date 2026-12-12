# FD-05 independent execution and re-test records

**Current Round 3 decision:** See the [Round 3 reconciliation](round-3-final-qa.md) and [tester decision record](round-3-acceptance-decision.md) for **11 PASS / 4 PARTIAL / 0 FAIL / 0 new confirmed defects this round** and Team 47's **ACCEPT WITH CONDITIONS** decision on 12 Dec 2026 at 15:04 ICT for `c6c86bb` / `eventcheck-00019-tfk`. FD-09/10/12/13 remain PARTIAL; exact edges are accepted through CI on that release. The Round 1/2 ledger below is historical.

**Historical Round 1/2 ledger status:** The [Round 1](EventCheck_Final_UAT_Report.md) and [Round 2](EventCheck_UAT_Round2_2026-12-10.md) reports are reconciled here against the [15-case plan](README.md). These are tester-reported observations on the served URL. `PARTIAL` means at least one required assertion lacks an observation or time fixture. The current Round 3 decision is stated above.

## Release and tester handoff

| Field | Reported value / verification limit |
|---|---|
| URL | `https://eventcheck-4otxlp3nna-as.a.run.app/` on 9–10 Dec 2026 |
| Release SHA / revision | `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129` / `eventcheck-00018-vmv`, declared by Product Team; live revision, digest and traffic unverified |
| Tester | Team 47, Section 01; Round 2 names Noppawit Tanmanee |
| Browser / OS | Round 2: Chrome 158.0.8127.108 / Windows 11; Round 1 browser version not recorded |
| Accounts | Synthetic Organizer A/B and Participant A/B; credentials excluded |
| Run tokens | Round 1 `FD05-1209A`; Round 2 `FD05-1210B` |
| Screenshot evidence | [Round 1 UAT-06](screenshot/round-1/UAT-06_capacity0_blocked_2026-12-09.jpg); Round 2 [FD-09](screenshot/round-2/R2_FD-09_idle_expired_login_page_2026-12-10.jpg), [FD-10](screenshot/round-2/R2_FD-10_deadline_after_refresh_2026-12-10.jpg), [FD-13/14](screenshot/round-2/R2_FD-13_FD-14_checkin_summary_2026-12-10.jpg). Visually inspected for visible personal/session data; EXIF empty. |

## Case execution ledger

Round 1 occurred approximately 21:20–22:00 ICT on 9 Dec; Round 2 approximately 10:38–11:56 ICT on 10 Dec. Fixture IDs and individual response times are in the linked reports. A status covers the whole plan case, not one passing step.

| UAT ID | Report and fixture | Observed result and missing assertion | Status |
|---|---|---|---|
| UAT-01 | [R1 §5](EventCheck_Final_UAT_Report.md#5-results-by-case); E1/R1 | Creation, public detail, ACTIVE registration, owner list and public privacy reported. Participant personal list and logout between roles unrecorded. Capacity changed 3→4, so planned remaining 2 unobserved. | PARTIAL |
| UAT-02 | [R1 §5](EventCheck_Final_UAT_Report.md#5-results-by-case); E2 | Duplicate rejected, count unchanged. Refreshed personal and owner views retaining original ID/status unrecorded. | PARTIAL |
| UAT-03 | [R1 §5](EventCheck_Final_UAT_Report.md#5-results-by-case); E3 | Distinct identities, full rejection, one ACTIVE, zero remaining. | PASS |
| UAT-04 | [R1 §5](EventCheck_Final_UAT_Report.md#5-results-by-case) | Protected and Participant organizer operations denied; post-logout access rejected. | PASS |
| UAT-05 | [R1 §5](EventCheck_Final_UAT_Report.md#5-results-by-case); E1 | B's owner list and direct requests denied; A's data unchanged. Role contexts used successively. | PASS |
| UAT-06 | [R1 §5](EventCheck_Final_UAT_Report.md#5-results-by-case); [screenshot](screenshot/round-1/UAT-06_capacity0_blocked_2026-12-09.jpg) | UI/API invalid cases rejected, stale time error cleared, no invalid Event. Corrected valid publication and refresh unrecorded. | PARTIAL |
| UAT-07 | [R1 §5](EventCheck_Final_UAT_Report.md#5-results-by-case); R1 | ID/status survived login switches. Timestamp comparison and refreshed observations in both authorized views unrecorded. | PARTIAL |
| UAT-08 | [R1 §5](EventCheck_Final_UAT_Report.md#5-results-by-case) | Four identities/roles, invalid login and logout revocation reported. | PASS |
| UAT-FD-09 | [R1 §5](EventCheck_Final_UAT_Report.md#5-results-by-case), [R2 §2](EventCheck_UAT_Round2_2026-12-10.md#2-results) | Participant B rejected after 16m32s idle. Exact 15-minute and 8-hour cutoffs, including both role contexts, unobserved. | PARTIAL |
| UAT-FD-10 | [R1 §5](EventCheck_Final_UAT_Report.md#5-results-by-case), [R2 §2](EventCheck_UAT_Round2_2026-12-10.md#2-results); E4 | Capacity edit, saved UI deadline, before/after registration results. Exact deadline edge unobserved. | PARTIAL |
| UAT-FD-11 | [R1 §5](EventCheck_Final_UAT_Report.md#5-results-by-case); E2 | Cancel, repeat, capacity release and new ACTIVE ID. Refreshed personal and owner views confirming history unrecorded. | PARTIAL |
| UAT-FD-12 | [R1 §5](EventCheck_Final_UAT_Report.md#5-results-by-case), [R2 §2](EventCheck_UAT_Round2_2026-12-10.md#2-results); E5 | Other-user, after-start and checked-in denials with unchanged state. Exact start edge unobserved. | PARTIAL |
| UAT-FD-13 | [R1 §5](EventCheck_Final_UAT_Report.md#5-results-by-case), [R2 §2](EventCheck_UAT_Round2_2026-12-10.md#2-results); E5 | Owner check-in, duplicate, participant/non-owner/cancelled denials. Exact window edges and explicit original actor/timestamp comparison after duplicate unrecorded. | PARTIAL |
| UAT-FD-14 | [R1 §5](EventCheck_Final_UAT_Report.md#5-results-by-case), [R2 §2](EventCheck_UAT_Round2_2026-12-10.md#2-results); E2/E5 | Zero, registration/cancellation and check-in summaries; 2 ACTIVE, 1 checked in, 1 not checked in, 50.0% UI after duplicate. | PASS |
| UAT-FD-15 | [R1 §5](EventCheck_Final_UAT_Report.md#5-results-by-case); E2 | Owner aggregate and non-owner/Participant/anonymous denials with no private disclosure. | PASS |

**Totals:** 15 attempted; **6 PASS, 9 PARTIAL, 0 FAIL, 0 wholly BLOCKED, 0 NOT RUN**. Automated boundary tests in [CI run 48612747869](https://github.com/Ttime52/EventCheck/actions/runs/48612747869) support engineering verification but do not substitute for independent UAT observations.

## Independent defect re-test ledger

| Defect | Final-release tester observation | Status / limit |
|---|---|---|
| OBS-03 / #65 | R1 UAT-06: time error and `aria-invalid` cleared after correcting End Time; capacity zero remained rejected. | Targeted retest reported PASS; case PARTIAL; [screenshot](screenshot/round-1/UAT-06_capacity0_blocked_2026-12-09.jpg) shows capacity rejection only. |
| OBS-04 / #66 | R1: “1 PLACE”, “FULL” and “3 PLACES” after reload. | Targeted retest reported PASS. |
| OBS-07 / #67 | R1: four synthetic accounts resolved to distinct names and IDs. | Targeted retest reported PASS. |

Historical Lab 6 and Round 1/2 records remain separate. At the time of this Round 1/2 ledger, formal acceptance and deployment identity verification were pending; the later Round 3 decision is **ACCEPT WITH CONDITIONS** for `c6c86bb` / `eventcheck-00019-tfk` only. The four exact-time cases remain PARTIAL, and the release identity and restart limits are documented in the [Round 3 reconciliation](round-3-final-qa.md).
