
-- Fix profile for user c5345da6: should be RESPONSAVEL, not DIRETORIA
UPDATE public.profiles 
SET role = 'RESPONSAVEL' 
WHERE id = 'c5345da6-a28a-4735-bd13-1022262267ec';

-- Delete wrong role entry
DELETE FROM public.user_roles 
WHERE user_id = 'c5345da6-a28a-4735-bd13-1022262267ec';

-- Insert correct role
INSERT INTO public.user_roles (user_id, role)
VALUES ('c5345da6-a28a-4735-bd13-1022262267ec', 'RESPONSAVEL');
