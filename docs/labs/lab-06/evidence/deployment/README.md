# Product Team Cloud Run deployment evidence

These are two Product Team-supplied Cloud Shell screenshots. They are archived as repository-safe redacted derivatives; Codex did not run the displayed commands or query GCP. The supplied originals remain unchanged outside the repository at the attachment paths. They are separate from the independent tester's 27 E-series screenshots.

The screenshots show deployment metadata and a point-in-time service traffic assignment. The Cloud Shell account name, billing banner, avatar, and Secret Manager reference name were redacted from repository copies. No secret value was visible in the supplied images. The `UAT_RESTART_MARKER` value is retained as relevant synthetic test metadata. No full revision configuration comparison was supplied.

| ID | Source and captured content | Repository copy |
|---|---|---|
| DEP-01 | Product Team Cloud Shell screenshot of `gcloud run revisions describe eventcheck-00014-4l9 --project=cpe334-th-008 --region=asia-southeast1`; shows creation timestamp `2026-11-28T11:32:38.840796Z`, `UAT_RESTART_MARKER=uat07-20261128-retest`, container image and status image digest `sha256:6b3ce9e3cf8d6406bb5319b451ae546b0723ac49b4abe5bb4123c1004086cb7c`. | [DEP-01 redacted PNG](DEP-01-revision-00014-metadata-REDACTED.png) |
| DEP-02 | Product Team Cloud Shell screenshot of `gcloud run services describe eventcheck --project=cpe334-th-008 --region=asia-southeast1`; shows latest-ready revision `eventcheck-00014-4l9`, `latestRevision: true`, and 100% traffic assigned to that revision. The screenshot has no visible command timestamp. | [DEP-02 redacted PNG](DEP-02-service-traffic-REDACTED.png) |

The digest matches the independent report's recorded platform image digest for revision `eventcheck-00013-kmb`. This supports that the same container image was used for both revisions, based on the supplied evidence. It does not show that the restart marker was the only configuration change. The 100% traffic value is a state observation, not the exact historical time traffic moved to 00014.

No deployment, service change, database operation, or smoke test was performed or claimed in this documentation update. See [release traceability](../../release-traceability.md) and the [proposed independent report reconciliation](../../independent-uat-reconciliation-amendment.md) for interpretation and remaining questions.
