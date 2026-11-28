# Sprint 1 release and deployment traceability

This table separates repository-verified Git history from deployment metadata reported by the Product Team/independent tester. GitHub API and GCP were not queried in this documentation pass.

| Stage | Version / evidence | Verification status |
|---|---|---|
| Original independent UAT baseline | `3821443a9414950185650b029ef1a88f93e5a1d9`; run `20261126-JAKKA`, 26–27 Nov 2026 | Report-supplied. The referenced original report was not found in the provided folder. |
| OBS-03 fix | Fix `6a8d10431161d5a92c749a7937f5afaa85099991`; PR #68 merge `1d03b52c5a5bedb92af257133b447b87b565a9db`; CI run `46044895856` | Git merge/commit is recorded in repository history/evidence. CI state is from checked-in record, not refreshed from GitHub. |
| OBS-04 fix | Fix `e734e950cc39fbd1f30d914a5e1ed569e1b9bc4a`; PR #69 merge / staging baseline `7fb3620f2288b4062ccffa88c262bee42207dab5`; CI run `46110592948` | Git history and checked-in evidence. CI state is not freshly queried. |
| OBS-07 test-data maintenance | PR #70 source head `58634dc573decc9027661c38a986cb4683a8ca9d`; merged into staging as `f8e3858`; reported CI run `46123256028` | Merge is verified in local Git history. CI run and review state are report/repository-recorded, not freshly queried. The tester did not execute the maintenance command. |
| Release to main | PR #79 merge commit `12f30b725ce290839a4321b67a04a56a89111f71`, with parents `91857c25f9ab27e9c904ca3886c0d3f1a67684dc` and `9b3bec326643b082aa31671cb0186b03cc546d51` | Commit and PR #79 merge are verified in local Git history. It descends from staging including PRs #68–#70. |
| Deployment workflow | GitHub Actions `Deploy to Cloud Run`, run `46130827323`; reported 28 Nov 2026, 16:30:58–16:36:15 ICT | Supplied in the independent report; run logs were unavailable for independent verification in this pass. |
| Cloud Run release | Service `eventcheck`; project `cpe334-th-008`; region `asia-southeast1`; URL `https://eventcheck-4otxlp3nna-as.a.run.app`; revision `eventcheck-00013-kmb`; reported creation 28 Nov 2026, 16:35:49 ICT and 100% traffic at 18:07 ICT | Report/Product Team evidence. Not independently queried in GCP. The retest report attributes OBS-03/04 to this revision; some later checks could be on 00013 or 00014. |
| Manifest-list digest | `sha256:ff3678a135a301bd4d7691bb8358ea028e6fee2f9b6012bd95ad9385329d1c9a` | Report says this was the deployment run summary digest. Not freshly verified. |
| Platform image digest | `asia-southeast1-docker.pkg.dev/cpe334-th-008/eventcheck/eventcheck@sha256:6b3ce9e3cf8d6406bb5319b451ae546b0723ac49b4abe5bb4123c1004086cb7c` | Report says this is `status.imageDigest` from revision description and the platform manifest exported by the same build. Relationship is report-supplied, not independently checked. |
| Subsequent revision | `eventcheck-00014-4l9`, reported serving 100%; exact creation time, image digest, and changed deployment settings not confirmed | E-27 shows revision history and visible configuration, but does not establish exact creation time/digest or a source commit. No automatic acceptance inheritance from revision 00013. |

## Deployment interpretation

The accepted independent release is SHA `12f30b725ce290839a4321b67a04a56a89111f71` / revision `eventcheck-00013-kmb`, exactly as recorded by Sec01-Team047. The independent report says the Cloud Run URL was supplied by the Product Team and that the deployment run lists it as the service URL. The app banner changed from “Deployment verification v3” to “Deployment verification v2”; the banner does not prove a commit or revision.

The source report attributes the difference between `ff3678a…` and `6b3ce9e…` to a multi-platform manifest-list digest and its platform-specific image digest. Preserve both labels; do not substitute one for the other.

UAT-07 checks after the revision change may have run against 00013 or 00014. The older Registration `afefa592-22f7-4b91-ba43-e952072a018e` predates the listed later revisions and remained available. The newer `55a08be7-b01b-42b1-83db-d5ebb14622f4` may have been created before or after 00014; exact timing is unknown. The report says the database was not reset only as an inference from old records remaining, and supplies no explicit operator confirmation or restart command. Do not claim those were verified.

## Follow-up verification

If a reviewer needs independently attested deployment metadata, obtain the deploy run summary and revision description through authorized read-only GitHub/GCP access. Specifically confirm run head and conclusion, image URI/digests, 00013 creation/traffic assignment, 00014 creation time/digest/settings, and the precise interval/revision for each retest. Do not deploy or modify cloud resources as part of this documentation record.
