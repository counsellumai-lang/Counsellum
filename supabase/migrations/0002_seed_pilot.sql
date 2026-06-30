-- Counsellum — OPTIONAL founder demo seed.
-- Creates a "pilot" firm pre-loaded with the rehearsed Ellison demo data so the
-- founder can walk through a populated product. Real firms start empty and
-- create their own matters. Safe to skip. Re-running creates a second pilot firm
-- (it is not idempotent) — run once.

do $$
declare
  v_firm     uuid;
  c_ellison  uuid;
  c_hartley  uuid;
  c_dawson   uuid;
  c_okafor   uuid;
  m_ellison  uuid;
  m_dawson   uuid;
  m_okafor   uuid;
  m_hartley  uuid;
begin
  insert into public.firms (name) values ('Aldridge & Whitfield LLP (pilot)')
    returning id into v_firm;

  -- Clients
  insert into public.clients (firm_id, name, type, email, phone, since) values
    (v_firm, 'Margaret Ellison', 'Individual', 'm.ellison@example.co.uk', '07700 900181', '2026-02-03')
    returning id into c_ellison;
  insert into public.clients (firm_id, name, type, email, phone, since) values
    (v_firm, 'Hartley & Rowe Holdings Ltd', 'Company', 'legal@hartleyrowe.example', '020 7946 0102', '2025-11-18')
    returning id into c_hartley;
  insert into public.clients (firm_id, name, type, email, phone, since) values
    (v_firm, 'James & Priya Dawson', 'Individual', 'dawson.home@example.co.uk', '07700 900244', '2026-04-09')
    returning id into c_dawson;
  insert into public.clients (firm_id, name, type, email, phone, since) values
    (v_firm, 'Adaeze Okafor', 'Individual', 'a.okafor@example.co.uk', '07700 900315', '2026-01-22')
    returning id into c_okafor;

  -- Matters
  insert into public.matters (firm_id, client_id, ref, name, area, status, party, opened_date, summary, flagship) values
    (v_firm, c_ellison, 'EMP-2026-014', 'Ellison v Brightwater Logistics Ltd', 'Employment', 'Active', 'Brightwater Logistics Ltd', '2026-02-03',
     'Unfair dismissal and unpaid notice following restructure. Pre-action correspondence underway; letter before action to be issued.', true)
    returning id into m_ellison;
  insert into public.matters (firm_id, client_id, ref, name, area, status, party, opened_date, summary) values
    (v_firm, c_dawson, 'CON-2026-051', 'Dawson — 14 Alder Mews, purchase', 'Conveyancing', 'Awaiting Response', 'Seller: T. Holloway', '2026-04-09',
     'Freehold purchase of 14 Alder Mews. Enquiries raised with seller''s solicitors; awaiting replies before exchange.')
    returning id into m_dawson;
  insert into public.matters (firm_id, client_id, ref, name, area, status, party, opened_date, summary) values
    (v_firm, c_okafor, 'FAM-2026-027', 'Okafor — financial remedy', 'Family', 'Active', 'Respondent: D. Okafor', '2026-01-22',
     'Financial remedy proceedings following divorce. Form E exchange completed; first directions appointment listed.')
    returning id into m_okafor;
  insert into public.matters (firm_id, client_id, ref, name, area, status, party, opened_date, summary) values
    (v_firm, c_hartley, 'DR-2026-008', 'Hartley & Rowe v Castlebrook Interiors', 'Dispute Resolution', 'On Hold', 'Castlebrook Interiors Ltd', '2025-11-18',
     'Breach of supply contract. Part 36 offer under consideration; matter paused pending client instructions.')
    returning id into m_hartley;

  -- Deadlines
  insert into public.deadlines (firm_id, matter_id, title, due_date, cpr_rule, derived_from, verified, urgent) values
    (v_firm, m_ellison, 'Issue letter before action', '2026-06-22', 'Pre-Action Protocol §6',
     '14 days from close of ACAS early conciliation (28 Apr 2026) plus reasonable pre-action period.', true, true),
    (v_firm, m_ellison, 'ET1 claim — limitation', '2026-07-27', 'ERA 1996 s.111 (as extended)',
     'Three months less one day from effective date of dismissal, extended by the ACAS conciliation stop-the-clock.', true, false),
    (v_firm, m_dawson, 'Reply to seller''s enquiries', '2026-06-18', 'Law Society Conveyancing Protocol',
     '10 working days from receipt of enquiries (4 Jun 2026).', true, true),
    (v_firm, m_okafor, 'File updated Form E disclosure', '2026-07-06', 'FPR 9.14(1)',
     '21 days before the first appointment (27 Jul 2026).', true, false),
    (v_firm, m_hartley, 'Respond to Part 36 offer', '2026-06-30', 'CPR 36.5(1)(c)',
     'Relevant period of 21 days from the date the offer was made (9 Jun 2026).', true, false);

  -- Documents
  insert into public.documents (firm_id, matter_id, name, type, folder, updated_date, ai_filed, size_kb) values
    (v_firm, m_ellison, 'Client care letter — Ellison.pdf', 'Letter', 'Correspondence', '2026-02-19', true, 86),
    (v_firm, m_ellison, 'Attendance note — initial conference.docx', 'Note', 'Notes', '2026-03-11', true, 42),
    (v_firm, m_ellison, 'Contract of employment (2021).pdf', 'Contract', 'Evidence', '2026-02-10', false, 318),
    (v_firm, m_ellison, 'ACAS EC certificate.pdf', 'Evidence', 'Evidence', '2026-04-28', false, 64),
    (v_firm, m_dawson, 'Draft enquiries before contract.docx', 'Letter', 'Correspondence', '2026-06-04', true, 51),
    (v_firm, m_okafor, 'Form E — applicant.pdf', 'Pleading', 'Disclosure', '2026-05-30', false, 412);

  -- Notes
  insert into public.notes (firm_id, matter_id, author, title, pinned, body, created_at) values
    (v_firm, m_ellison, 'A. Whitfield', 'Case strategy — next steps', true,
     E'Claim is in time: ACAS early conciliation concluded 28 Apr 2026, so the ET1 limitation runs to 27 Jul 2026.\n\nPriority is to issue the letter before action under Pre-Action Protocol §6 before 22 Jun and invite without-prejudice discussions. Prospects on unfair dismissal are good — no meaningful consultation and selection criteria not objectively applied.\n\nReserve the position on notice pay. Keep the Tribunal route open if no constructive response within 14 days.',
     '2026-06-12T09:40:00'),
    (v_firm, m_ellison, 'A. Whitfield', 'Initial conference — key points', false,
     E'Client gave a clear, consistent account. Employed as Logistics Operations Manager from Mar 2019 to 30 Jan 2026. Dismissal framed as redundancy following a restructure, but no consultation meeting and no consideration of alternative roles.\n\nClient has the contract of employment and the redundancy letter. Advised on merits, time limits and the ACAS step. Client wishes to proceed.',
     '2026-03-11T16:45:00'),
    (v_firm, m_ellison, 'A. Whitfield', 'ACAS early conciliation concluded', false,
     E'EC certificate issued today. Stop-the-clock period applied; limitation recalculated and diarised. Certificate filed to Evidence.',
     '2026-04-28T10:15:00'),
    (v_firm, m_dawson, 'A. Whitfield', 'Enquiries before contract raised', false,
     E'Standard CPSE enquiries sent to the seller''s solicitors, plus specific enquiries on the boundary to the rear and the FENSA certificate for the 2021 windows. Awaiting replies before we report to the client on title.',
     '2026-06-04T11:20:00'),
    (v_firm, m_okafor, 'A. Whitfield', 'Form E exchange complete', false,
     E'Both parties'' Form E disclosure now exchanged. Preparing the questionnaire and chronology ahead of the first directions appointment. Pension on a defined-benefit scheme — CETV obtained; PODE may be required.',
     '2026-06-10T10:05:00'),
    (v_firm, m_hartley, 'A. Whitfield', 'Part 36 offer — client to advise', true,
     E'Castlebrook have made a Part 36 offer. Relevant period of 21 days runs to 30 Jun 2026. Matter on hold pending the client''s instructions on whether to accept, reject or make a counter-offer. Cost consequences of late acceptance explained.',
     '2026-06-09T12:10:00');

  -- Activity log
  insert into public.activity_log (firm_id, matter_id, actor, action, created_at) values
    (v_firm, m_ellison, 'A. Whitfield', 'Opened matter and recorded client instructions', '2026-02-03T10:05:00'),
    (v_firm, m_ellison, 'Counsellum', 'Drafted client care letter and filed to Correspondence', '2026-02-19T14:22:00'),
    (v_firm, m_ellison, 'A. Whitfield', 'Recorded attendance note from initial conference', '2026-03-11T16:48:00'),
    (v_firm, m_ellison, 'A. Whitfield', 'Uploaded ACAS early conciliation certificate to Evidence', '2026-04-28T09:30:00'),
    (v_firm, m_ellison, 'Counsellum', 'Recalculated LBA deadline against Pre-Action Protocol §6', '2026-06-12T09:31:00'),
    (v_firm, m_ellison, 'A. Whitfield', 'Filed contract of employment to Evidence', '2026-06-13T15:02:00'),
    (v_firm, m_ellison, 'Counsellum', 'Reminder issued — letter before action due in 9 days', '2026-06-13T15:20:00'),
    (v_firm, m_dawson, 'A. Whitfield', 'Sent enquiries before contract to seller''s solicitors', '2026-06-04T11:10:00'),
    (v_firm, m_dawson, 'Counsellum', 'Reminder issued — reply to enquiries due in 6 days', '2026-06-12T16:40:00'),
    (v_firm, m_okafor, 'A. Whitfield', 'Uploaded applicant''s Form E to Disclosure', '2026-05-30T13:15:00'),
    (v_firm, m_okafor, 'Counsellum', 'Diarised first directions appointment for 27 Jul 2026', '2026-06-10T10:00:00'),
    (v_firm, m_hartley, 'A. Whitfield', 'Logged Part 36 offer received from Castlebrook Interiors', '2026-06-09T12:05:00');

  raise notice 'Pilot firm created: %', v_firm;
end $$;

-- ── Link your Clerk login to the pilot firm ─────────────────────────────────
-- After signing in once, get your Clerk user id (Clerk dashboard → Users, looks
-- like user_xxx) and the pilot firm id (select id, name from public.firms),
-- then run:
--
--   insert into public.firm_members (firm_id, clerk_user_id, role)
--   values ('<pilot-firm-id>', '<your-clerk-user-id>', 'admin')
--   on conflict (firm_id, clerk_user_id) do nothing;
--
-- (If the bootstrap already created an empty personal firm for you, delete that
--  membership row first so the pilot firm is the one you land in.)
