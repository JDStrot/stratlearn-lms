-- Made-up team for filming the how-to videos (see docs/resource-center.md).
-- LOCAL DATABASE ONLY. Never run this on the live one. Everyone here is fictional.
begin;
select setseed(0.42);
delete from organizations where id::text like '10000000-%' or join_code='DEMO';
delete from auth.users where email like '%@example.com';

insert into organizations (id, name, join_code, plan, seat_limit, created_at, training_settings, notify_settings, quiz_settings, records_settings, trainer_settings, dashboard_settings) values
 ('10000000-0000-0000-0000-000000000001','Riverside Fitness','RIVER26','standard',60, now()-interval '15 months',
  '{"grace_days":0,"default_due_days":30}','{}','{"pass_score":80,"max_attempts":3}','{"time_zone":"America/Los_Angeles"}',
  '{"safety":{"name":"Chris Park","title":"Safety Manager","qualifications":"OSHA 30 card, 8 years running gym safety","email":"chris.park@example.com"},"hr":{"name":"Priya Shah","title":"HR Manager","qualifications":"10 years in HR, trained in California harassment rules","email":"priya.shah@example.com"}}','{}'),
 ('10000000-0000-0000-0000-000000000002','Lakeside Swim Club','LAKE26','standard',30, now()-interval '6 months','{}','{}','{}','{}','{}','{}');

insert into auth.users (id, email, pw) values
 ('20000000-0000-0000-0000-000000000001','dana.ruiz@example.com','riverside-2026'),
 ('20000000-0000-0000-0000-000000000002','alex.kim@example.com','riverside-2026');

insert into locations (id, org_id, name, city, state, created_at) values
 ('30000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','Downtown','Los Angeles','CA',now()-interval '15 months'),
 ('30000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000001','Eastside','Pasadena','CA',now()-interval '15 months'),
 ('30000000-0000-0000-0000-000000000003','10000000-0000-0000-0000-000000000001','Brooklyn','New York','NY',now()-interval '15 months'),
 ('30000000-0000-0000-0000-000000000011','10000000-0000-0000-0000-000000000002','Main pool','San Diego','CA',now()-interval '6 months');
insert into job_roles (id, org_id, name) values
 ('40000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','Front desk'),
 ('40000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000001','Trainer'),
 ('40000000-0000-0000-0000-000000000003','10000000-0000-0000-0000-000000000001','Cleaning crew'),
 ('40000000-0000-0000-0000-000000000004','10000000-0000-0000-0000-000000000001','Shift lead'),
 ('40000000-0000-0000-0000-000000000011','10000000-0000-0000-0000-000000000002','Lifeguard');
insert into staff_members (user_id, org_id, role, display_name, location_ids, created_at) values
 ('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','owner','Dana Ruiz',null,now()-interval '15 months'),
 ('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000002','owner','Dana Ruiz',null,now()-interval '6 months'),
 ('20000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000001','manager','Alex Kim',null,now()-interval '9 months');
insert into org_packs (org_id, pack_id) select o.id, p.id from organizations o, packs p
 where o.join_code in ('RIVER26','LAKE26') and p.slug in ('fitness-gyms','workplace-essentials','employee-wellbeing');

-- n, name, role 1-4, location 1-3, months on the team, how much they finish (0-100), language
create temp table folk (n int, name text, r int, l int, months int, eager int, lang text) on commit drop;
insert into folk values
 (1,'Maria Lopez',1,1,14,60,'en'),(2,'Jordan Lee',1,1,13,95,'en'),(3,'Sam Patel',2,1,12,90,'en'),(4,'Tessa Green',2,1,11,85,'en'),
 (5,'Luis Ortega',3,1,10,55,'es'),(6,'Nina Brooks',4,1,14,100,'en'),(7,'Omar Haddad',2,2,12,45,'en'),(8,'Grace Kim',1,2,9,90,'en'),
 (9,'Ana Torres',3,2,8,80,'es'),(10,'Marcus Hill',2,2,7,95,'en'),(11,'Ella Novak',1,2,6,70,'en'),(12,'Ruben Diaz',3,2,13,90,'es'),
 (13,'Kayla Reed',4,2,12,100,'en'),(14,'Ben Carter',2,3,10,75,'en'),(15,'Ivy Chen',1,3,9,95,'en'),(16,'Dante Moore',2,3,5,35,'en'),
 (17,'Sofia Rossi',1,3,4,85,'en'),(18,'Miguel Santos',3,3,11,65,'es'),(19,'Hannah Wolfe',4,3,13,95,'en'),(20,'Tyler Quinn',2,1,3,60,'en'),
 (21,'Rosa Medina',3,1,2,70,'es'),(22,'Aiden Walsh',1,2,2,50,'en'),(23,'Zoe Adams',2,3,1,40,'en'),(24,'Leo Martin',1,1,1,30,'en');
insert into learners (id, org_id, display_name, username, job_role_id, location_id, preferred_language, email, created_at, start_date, last_login_at)
select ('50000000-0000-0000-0000-0000000000'||lpad(n::text,2,'0'))::uuid, '10000000-0000-0000-0000-000000000001', name,
       lower(replace(name,' ','.')), ('40000000-0000-0000-0000-00000000000'||r)::uuid, ('30000000-0000-0000-0000-00000000000'||l)::uuid, lang,
       case when n%3<>0 or n=6 then lower(replace(name,' ','.'))||'@example.com' end,
       now()-make_interval(months=>months), (now()-make_interval(months=>months))::date,
       case when n in (24,16) then null else now()-make_interval(hours=>(random()*300)::int+3) end from folk;
insert into learners (id, org_id, display_name, username, job_role_id, location_id, is_active, created_at)
values ('50000000-0000-0000-0000-000000000030','10000000-0000-0000-0000-000000000001','Paul Simms','paul.simms','40000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001',false,now()-interval '14 months');
insert into learners (org_id, display_name, username, job_role_id, location_id, created_at, last_login_at)
select '10000000-0000-0000-0000-000000000002', x, lower(replace(x,' ','.')),'40000000-0000-0000-0000-000000000011','30000000-0000-0000-0000-000000000011', now()-interval '5 months', now()-interval '2 days'
 from unnest(array['Jade Foster','Noah Price','Mia Grant','Owen Bell','Lily Tran','Cole Ramsey']) x;
select set_learner_pin(id,'4827') from learners where org_id::text like '1000%';
-- Omar typed the wrong PIN too many times.
update learners set failed_pin_attempts=5, locked_until=now()+interval '30 days' where username='omar.haddad';

-- Training: everyone, by place, by job.
create temp table plan (slug text, r int, l int, days int, pack text, path text) on commit drop;
insert into plan values
 ('slips-trips-falls',null,null,30,null,null),('fire-safety',null,null,30,null,null),('gym-cleaning-sanitation',null,null,45,null,null),
 ('harassment-prevention-ca',null,1,30,null,null),('harassment-prevention-ca',null,2,30,null,null),('harassment-prevention-ny',null,3,30,null,null),
 ('gym-tours-trials-first-visit',1,null,60,'fitness-gyms','front-desk'),('membership-sales-no-pressure',1,null,60,'fitness-gyms','front-desk'),
 ('billing-disputes-refunds',1,null,60,'fitness-gyms','front-desk'),
 ('screening-new-clients',2,null,45,'fitness-gyms','trainers'),('hands-on-cues-consent',2,null,45,'fitness-gyms','trainers'),
 ('bloodborne-pathogens',2,null,30,null,null),('bloodborne-pathogens',3,null,30,null,null),('hazard-communication',3,null,30,null,null),
 ('leading-friends',4,null,60,'fitness-gyms','leads'),('running-a-great-shift',4,null,60,'fitness-gyms','leads'),('giving-feedback',4,null,60,'fitness-gyms','leads');
insert into assignments (org_id, course_id, job_role_id, location_id, due_within_days, due_at, pack_id, pack_path, assigned_by, created_at)
select '10000000-0000-0000-0000-000000000001', c.id, ('40000000-0000-0000-0000-00000000000'||r)::uuid, ('30000000-0000-0000-0000-00000000000'||l)::uuid,
       days, now()-interval '15 months'+make_interval(days=>days), p.id, plan.path, '20000000-0000-0000-0000-000000000001', now()-interval '15 months'
  from plan join courses c on c.slug=plan.slug left join packs p on p.slug=plan.pack;
insert into assignments (org_id, course_id, optional, pack_id, pack_path, assigned_by)
select '10000000-0000-0000-0000-000000000001', course_id, true, pack_id, path, '20000000-0000-0000-0000-000000000001' from
 (select pc.*, row_number() over (partition by path order by position) k from pack_courses pc join packs p on p.id=pack_id where p.slug='employee-wellbeing' and path in ('mind-and-mood','body-and-energy')) x where k<=6;
insert into assignments (org_id, course_id, due_within_days, due_at) select '10000000-0000-0000-0000-000000000002', id, 30, now()-interval '4 months' from courses where slug in ('slips-trips-falls','pool-hot-tub-sauna-safety','fire-safety');

-- What each person is on the hook for, and when they finished it.
create temp table did on commit drop as
select l.id lid, l.org_id, c.id cid, c.version, c.default_recurrence_months rec, f.eager, f.lang, f.months, plan.days, random() a, random() b, random() d
  from folk f join learners l on l.username=lower(replace(f.name,' ','.')) and l.org_id='10000000-0000-0000-0000-000000000001'
  join plan on (plan.r is null or plan.r=f.r) and (plan.l is null or plan.l=f.l) join courses c on c.slug=plan.slug where f.n<>1;
insert into completions (org_id, learner_id, course_id, course_version, language, score, seconds_spent, attempts, completed_at)
select org_id, lid, cid, version, lang, 80+(b*20)::int, 280+(d*260)::int, 1+(d>0.85)::int,
       greatest(now()-make_interval(months=>months), now()-make_interval(months=>coalesce(least(rec,12),12))+interval '20 days') + make_interval(days=>(b*least(days,months*28-3))::int, hours=>(d*9)::int)
  from did where a*100<eager;
insert into completions (org_id, learner_id, course_id, course_version, language, score, seconds_spent, attempts, completed_at)
select l.org_id, l.id, c.id, c.version, 'en', 85+(random()*15)::int, 300+(random()*200)::int, 1, now()-make_interval(days=>(random()*90)::int) from learners l join courses c on c.slug in ('slips-trips-falls','fire-safety') where l.org_id='10000000-0000-0000-0000-000000000002' and random()<.8;
delete from completions where completed_at>now();

-- Maria: two done, one back for retraining, the rest to do.
insert into completions (org_id, learner_id, course_id, course_version, language, score, seconds_spent, attempts, completed_at)
select '10000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000001', c.id, c.version, 'en', x.score, 402, 1, now()-x.ago::interval
  from (values ('slips-trips-falls',96,'40 days'),('fire-safety',92,'33 days'),('gym-cleaning-sanitation',100,'2 days'),('harassment-prevention-ca',90,'24 months -9 days')) x(slug,score,ago) join courses c on c.slug=x.slug;
update assignments a set due_at=now()+interval '12 days', due_within_days=null from courses c where c.id=a.course_id and a.job_role_id='40000000-0000-0000-0000-000000000001' and c.slug<>'billing-disputes-refunds';

insert into certificates (completion_id, org_id, learner_id, course_id, issued_at, expires_at)
select m.id, m.org_id, m.learner_id, m.course_id, m.completed_at, case when c.default_recurrence_months is not null then m.completed_at+make_interval(months=>c.default_recurrence_months) end
  from completions m join courses c on c.id=m.course_id;
insert into learner_badges (learner_id, badge_id, earned_at) select m.learner_id, b.id, m.completed_at from completions m join badges b on b.course_id=m.course_id on conflict do nothing;
insert into course_attempts (org_id, learner_id, course_id, course_version, kind, score, created_at)
select org_id, learner_id, course_id, course_version, 'attempt', 60+(random()*15)::int, completed_at-interval '1 day' from completions where attempts>1;
-- Dante ran out of tries on a course he hasn't finished.
delete from completions where learner_id='50000000-0000-0000-0000-000000000016' and course_id=(select id from courses where slug='screening-new-clients');
insert into course_attempts (org_id, learner_id, course_id, course_version, kind, score, created_at)
select '10000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000016', id, version, 'attempt', s, now()-make_interval(days=>s-60) from courses, unnest(array[64,68,72]) s where slug='screening-new-clients';

-- XP and streaks
insert into learner_course_xp (learner_id, org_id, course_id, xp, seen)
select learner_id, org_id, course_id, 130+(random()*90)::int, 0 from completions on conflict do nothing;
insert into learner_xp_days (learner_id, org_id, day, xp)
select l.id, l.org_id, (now() at time zone 'America/Los_Angeles')::date-g, 40+(random()*120)::int from learners l, generate_series(0,5) g where l.is_active and (random()<.45 or (l.username='maria.lopez' and g<3)) on conflict do nothing;
insert into learner_xp_ranks (learner_id, rank) select x.learner_id, r from (select learner_id, sum(xp) t from learner_course_xp group by 1) x, unnest(array[1,2]) r where x.t>=(array[100,500])[r] on conflict do nothing;

-- Questions for the trainer
insert into trainer_questions (org_id, learner_id, course_id, topic, question, token, created_at, answer, answered_at, answered_by, status, learner_seen_at, sent_to)
select '10000000-0000-0000-0000-000000000001', ('50000000-0000-0000-0000-0000000000'||x.n)::uuid, c.id, x.topic, x.q, md5(x.q), now()-x.ago::interval, x.a, case when x.a is not null then now()-x.ago::interval+interval '5 hours' end, case when x.a is not null then x.who end, case when x.a is not null then 'answered' else 'open' end, now(),
       case x.topic when 'hr' then '{"name":"Priya Shah","email":"priya.shah@example.com"}'::jsonb else '{"name":"Chris Park","email":"chris.park@example.com"}'::jsonb end
 from (values
 ('09','bloodborne-pathogens','safety','If I find a used bandage in the locker room, do I need gloves to pick it up?',null,null,'20 hours'),
 ('02','harassment-prevention-ca','hr','Can I report something that happened to a coworker, not me?',null,null,'4 hours'),
 ('12','hazard-communication','safety','Where do we keep the safety data sheets?','In the red binder by the supply closet at each club. You can also open them on the front desk computer.','Chris Park','9 days'),
 ('03','bloodborne-pathogens','safety','What do I do if a client gets a nosebleed on the mat?','Put on gloves, block off the mat, and clean it with the spill kit under the front desk. Then tell the shift lead.','Chris Park','21 days'))
 x(n,slug,topic,q,a,who,ago) join courses c on c.slug=x.slug;

insert into org_documents (org_id, title, storage_path, file_name, content_type, size_bytes, created_at) values
 ('10000000-0000-0000-0000-000000000001','Emergency Action Plan','docs/plan.pdf','emergency-action-plan.pdf','application/pdf',48211,now()-interval '3 months'),
 ('10000000-0000-0000-0000-000000000001','Employee Handbook 2026','docs/handbook.pdf','handbook-2026.pdf','application/pdf',90211,now()-interval '11 months');
insert into notification_log (org_id, kind, learner_id, course_id, sent_to, created_at)
select l.org_id,'reminder',l.id,c.id,l.email,now()-make_interval(days=>(random()*12)::int) from learners l, courses c where c.slug='fire-safety' and l.email is not null and l.org_id='10000000-0000-0000-0000-000000000001' and random()<.35;
insert into admin_events (org_id, actor_id, action, details, created_at) values
 ('10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','people.add','{"count":1}',now()-interval '30 days');
commit;
