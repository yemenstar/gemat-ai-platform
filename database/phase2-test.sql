-- Run as database administrator. All test changes stay in a transaction and are rolled back.
begin;
select set_config('request.jwt.claim.sub',(select user_id::text from public.gemat_cv_admins limit 1),true);
set local role authenticated;
do $$ begin
 begin
  insert into public.gemat_appointments(kind,preferred_at,consent_at) values('office',now()+interval '1 day',now());
  raise exception 'appointment gate unexpectedly open';
 exception when insufficient_privilege then null; end;
 insert into public.gemat_cv_catalog(reference,country,display_name,status,consent_confirmed) values('GEMAT-AA00000001','Philippines','TEST ONLY','draft',false);
 begin
  update public.gemat_cv_catalog set status='published',consent_confirmed=true,approved_at=now() where reference='GEMAT-AA00000001';
  raise exception 'CV gate unexpectedly open';
 exception when insufficient_privilege then null; end;
end $$;
reset role;
update public.gemat_portal_settings set live_intake=true where id=true;
delete from public.gemat_cv_admins where user_id=auth.uid();
set local role authenticated;
do $$ declare aid uuid; rid uuid; begin
 insert into public.gemat_requests(country,skill,customer_name,phone,consent_at) values('Philippines','cleaning','TEST ONLY','0000000000',now()) returning id into rid;
 insert into public.gemat_appointments(kind,preferred_at,consent_at) values('video_interview',now()+interval '1 day',now()) returning id into aid;
 if (select count(*) from public.gemat_appointments where id=aid)<>1 then raise exception 'owner read failed'; end if;
 update public.gemat_appointments set status='cancelled' where id=aid;
 if found then raise exception 'customer mutation leak'; end if;
 update public.gemat_requests set status='closed' where id=rid;
 if found then raise exception 'customer request mutation leak'; end if;
 if exists(select 1 from public.gemat_cv_catalog where reference='GEMAT-AA00000001') then raise exception 'CV draft leak'; end if;
 begin
  insert into public.gemat_appointments(kind,preferred_at,consent_at) values('phone',now()+interval '2 days',now());
  raise exception 'rate limit failed' using errcode='XX000';
 exception when sqlstate 'P0001' then null; end;
end $$;
reset role;
insert into public.gemat_cv_admins(user_id) values(auth.uid());
set local role authenticated;
do $$ begin
 update public.gemat_appointments set status='confirmed',confirmed_at=now()+interval '1 day',meeting_url='https://meet.google.com/abc-defg-hij' where kind='video_interview' and owner_id=auth.uid();
 if not found then raise exception 'admin approval failed'; end if;
 begin
  update public.gemat_appointments set meeting_url='https://example.invalid/fake' where kind='video_interview' and owner_id=auth.uid();
  raise exception 'invalid host accepted';
 exception when check_violation then null; end;
end $$;
reset role;
set local role anon;
do $$ begin
 begin perform id from public.gemat_appointments; raise exception 'anon appointment leak'; exception when insufficient_privilege then null; end;
 if exists(select 1 from public.gemat_cv_catalog where reference='GEMAT-AA00000001') then raise exception 'anon CV leak'; end if;
end $$;
rollback;
