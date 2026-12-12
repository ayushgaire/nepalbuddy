# NepalBuddy booking pilot

Apply migrations through 0012 on a staging database before deploying the frontend. Use separate traveler, business and administrator accounts for the staging test.

1. The business creates its provider listing. An administrator verifies the listing and uses Admin → Booking listings to map the existing catalog entry to the provider UUID. For events, add each real occurrence with its own slug, official organizer URL, and start in Nepal time.
2. The business enables requests in Business → My listings. The exact public card now leads to a listing-specific NepalBuddy form. If the business pauses requests, the card uses its provider link and the database rejects new requests even from an already-open form.
3. A traveler signs in, submits the form, and sees the request in Your account. The provider checks their own inventory, reserves the room or spots, agrees on price and cancellation terms with the traveler, and records those terms in Business → Bookings. The traveler sees the decision after opening or refreshing the account page.

Operators check their dashboard for new requests. The pilot does not send automatic email or accept payments. Coordinate changes and cancellations after confirmation directly with the provider using the reservation reference.

## Instant booking

Add a dedicated allocation for each participating listing. For hotels, store a sellable quantity per room type and Nepal-local night. Free stock must exist for every night from check-in through the night before check-out. For events, store a fixed capacity per session. Put booking creation and inventory decrement in the same PostgreSQL transaction, locking every affected row in a stable order and making retries idempotent. Restore cancelled inventory exactly once where allowed. A provider must reserve the allocation exclusively for NepalBuddy, or offer a supplier API that can accept or reject the reservation atomically. Leave instant booking disabled until that source is verified.
