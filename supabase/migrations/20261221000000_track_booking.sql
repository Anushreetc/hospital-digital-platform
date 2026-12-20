-- Track my booking: a patient checks one booking with its booking number and mobile number.
-- No account is needed. Both values must match, so a booking number alone reveals nothing.
-- Returns no patient name beyond the first letter, and nothing about other patients except
-- how many people are still ahead in the same doctor's queue that day.

create or replace function public.track_booking(p_code text, p_phone text)
returns jsonb
language plpgsql stable security definer
set search_path = ''
as $$
declare
  v_code  text := upper(btrim(coalesce(p_code, '')));
  v_phone text := right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10);
  a       record;
  v_ahead int;
  v_now   int;
begin
  if v_code = '' or v_phone !~ '^[6-9][0-9]{9}$' then
    return jsonb_build_object('found', false);
  end if;

  select ap.code, ap.status, ap.appointment_date, ap.slot_time, ap.token_number,
         ap.doctor_id, left(ap.patient_name, 1) as initial,
         d.name as doctor_name, dep.name as department_name
    into a
    from public.appointments ap
    join public.doctors d on d.id = ap.doctor_id
    join public.departments dep on dep.id = ap.department_id
   where upper(ap.code) = v_code and ap.patient_phone = v_phone;

  if not found then
    return jsonb_build_object('found', false);
  end if;

  -- Patients with an earlier token for the same doctor and day who have not been seen yet.
  select count(*) into v_ahead
    from public.appointments o
   where o.doctor_id = a.doctor_id and o.appointment_date = a.appointment_date
     and o.token_number < a.token_number
     and o.status in ('NEW', 'CONTACTED', 'CONFIRMED');

  -- The highest token the doctor has finished that day.
  select max(o.token_number) into v_now
    from public.appointments o
   where o.doctor_id = a.doctor_id and o.appointment_date = a.appointment_date
     and o.status = 'COMPLETED';

  return jsonb_build_object(
    'found', true,
    'code', a.code,
    'status', a.status,
    'date', a.appointment_date,
    'time', to_char(a.slot_time, 'HH24:MI'),
    'token', a.token_number,
    'doctor', a.doctor_name,
    'department', a.department_name,
    'initial', a.initial,
    'ahead', v_ahead,
    'now_serving', v_now,
    'today', public.hospital_today()
  );
end;
$$;

revoke all on function public.track_booking(text, text) from public;
grant execute on function public.track_booking(text, text) to anon, authenticated;
