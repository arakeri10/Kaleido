-- The contact form (app/contact) checks these limits, but anyone can insert through the API
-- with the public key: the database enforces them too (same limits as app/contact/actions.ts).
alter table public.contacts
    add constraint contacts_name_length check (char_length(name) between 1 and 100),
    add constraint contacts_email_format check (char_length(email) <= 254 and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
    add constraint contacts_message_length check (char_length(message) between 10 and 2000);
