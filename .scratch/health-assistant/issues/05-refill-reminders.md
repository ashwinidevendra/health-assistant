# 05: Refill reminders based on typical usage

**What to build:** For each product in her routine, the app works out when it will run out from pack size and typical daily use (for example, a 30 ml serum used at about 0.5 ml a day lasts about 60 days) and sends a refill Reminder about 5 days before, with one-tap reorder.

**Blocked by:** 04

**Status:** resolved

- [x] Run-out date = delivery date + pack size / typical daily use
- [x] Refill Reminder appears 5 days before the run-out date
- [x] One tap from the Reminder places a repeat Order
