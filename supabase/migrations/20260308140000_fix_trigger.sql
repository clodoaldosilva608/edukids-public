
-- Fix handle_new_user trigger to be more resilient and handle all roles correctly
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  user_role_val public.user_role;
  new_instituicao_id UUID;
  user_name TEXT;
BEGIN
  -- Extract values with safe defaults
  user_role_val := COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'RESPONSAVEL');
  user_name := COALESCE(NEW.raw_user_meta_data->>'name', 'Usuário');
  
  -- 1. Create profile
  BEGIN
    INSERT INTO public.profiles (id, nome, email, role)
    VALUES (NEW.id, user_name, NEW.email, user_role_val);
  EXCEPTION WHEN others THEN
    RAISE LOG 'Error inserting profile for user %: %', NEW.id, SQLERRM;
    -- We continue here to see if we can at least create the core identity, 
    -- but usually, if profile fails, we should know why.
  END;
  
  -- 2. Handle specific roles logic
  IF user_role_val = 'DIRETORIA' THEN
    BEGIN
      -- Create initial institution for the school director
      INSERT INTO public.instituicoes (nome, cnpj, endereco, telefone)
      VALUES (
        COALESCE(NEW.raw_user_meta_data->>'institution_name', 'Minha Escola'),
        NULLIF(NEW.raw_user_meta_data->>'cnpj', ''),
        NULLIF(NEW.raw_user_meta_data->>'endereco', ''),
        NULLIF(NEW.raw_user_meta_data->>'telefone', '')
      )
      RETURNING id INTO new_instituicao_id;
      
      -- Link profile to institution
      UPDATE public.profiles SET instituicao_id = new_instituicao_id WHERE id = NEW.id;
      
      -- Create user_role entry linked to institution
      INSERT INTO public.user_roles (user_id, role, instituicao_id)
      VALUES (NEW.id, 'DIRETORIA', new_instituicao_id)
      ON CONFLICT (user_id, role, instituicao_id) DO NOTHING;
      
    EXCEPTION WHEN others THEN
      RAISE LOG 'Error during DIRETORIA setup for user %: %', NEW.id, SQLERRM;
      -- On error, we still return NEW to allow user creation, but log it
    END;
  ELSE
    -- 3. For other roles (PROFESSOR, RESPONSAVEL, etc.), just ensure they have the role entry
    BEGIN
      INSERT INTO public.user_roles (user_id, role, instituicao_id)
      VALUES (NEW.id, user_role_val, NULL)
      ON CONFLICT (user_id, role, instituicao_id) DO NOTHING;
    EXCEPTION WHEN others THEN
      RAISE LOG 'Error inserting user_role for user %: %', NEW.id, SQLERRM;
    END;
  END IF;
  
  RETURN NEW;
END;
$$;
