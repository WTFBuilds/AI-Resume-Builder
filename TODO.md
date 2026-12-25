# AIResume migration

- [x] Map dashboard, editor, history, sharing and export to their existing routes.
- [x] Configure the server-only Atlas connection and Google sign-in.
- [x] Move resume CRUD, tags, versions and sharing to MongoDB.
- [x] Serialize autosaves and persist the selected template.
- [x] Print the saved revision with the preview renderer inside Next.js.
- [x] Verify build, editor behavior, ownership and PDF output.
- [x] Configure the supplied Google web client and verify the registered local callback.
- [ ] Complete Google consent and verify a signed-in dashboard session.
- [x] Check the Atlas repository with 100 synthetic editors, each saving three times at three-second intervals. All 300 saves succeeded. The 95th percentile was 970 ms.
- [ ] Exercise 100 authenticated browser sessions and PDF bursts on the intended hosting tier.
- [ ] Compare preview and PDF pagination on multi-page A4 and Letter documents, including extracted text order.
- [ ] Reconcile existing PostgreSQL accounts and documents before production cutover.
