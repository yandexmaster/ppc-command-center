
-- Create enum for roles
CREATE TYPE public.app_role AS ENUM ('admin', 'department_head', 'team_lead', 'project_manager', 'specialist', 'client');

-- Create enum for traffic sources
CREATE TYPE public.traffic_source AS ENUM ('yandex', 'google', 'vk', 'telegram', 'facebook', 'avito', 'market_platform', 'other');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create user_roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  traffic_source traffic_source, -- For department_head role
  parent_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL, -- For hierarchy (team_lead -> department_head)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE (user_id, role)
);

-- Create projects table
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  client_name TEXT NOT NULL,
  traffic_source traffic_source NOT NULL,
  status TEXT DEFAULT 'ok' CHECK (status IN ('ok', 'control', 'urgent')),
  budget NUMERIC DEFAULT 0,
  leads INTEGER DEFAULT 0,
  revenue NUMERIC DEFAULT 0,
  cpl NUMERIC DEFAULT 0,
  romi NUMERIC DEFAULT 0,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create project_assignments table (links users to projects)
CREATE TABLE public.project_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL, -- Role of user on this project
  assigned_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE (project_id, user_id)
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_assignments ENABLE ROW LEVEL SECURITY;

-- Security definer function to check if user has a specific role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Function to get user's traffic source (for department heads)
CREATE OR REPLACE FUNCTION public.get_user_traffic_source(_user_id UUID)
RETURNS traffic_source
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT traffic_source
  FROM public.user_roles
  WHERE user_id = _user_id
    AND role = 'department_head'
  LIMIT 1
$$;

-- Function to check if user can view project
CREATE OR REPLACE FUNCTION public.can_view_project(_user_id UUID, _project_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    -- Admin sees everything
    public.has_role(_user_id, 'admin')
    OR
    -- Department head sees projects with their traffic source
    (public.has_role(_user_id, 'department_head') AND EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = _project_id 
        AND p.traffic_source = public.get_user_traffic_source(_user_id)
    ))
    OR
    -- User is assigned to this project
    EXISTS (
      SELECT 1 FROM public.project_assignments pa
      WHERE pa.project_id = _project_id AND pa.user_id = _user_id
    )
$$;

-- Profiles policies
CREATE POLICY "Users can view their own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles"
ON public.profiles FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Department heads can view profiles in their department"
ON public.profiles FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'department_head'));

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- User roles policies
CREATE POLICY "Users can view their own roles"
ON public.user_roles FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
ON public.user_roles FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Department heads can view roles in their department"
ON public.user_roles FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'department_head'));

CREATE POLICY "Department heads can manage team leads and below"
ON public.user_roles FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'department_head') 
  AND role IN ('team_lead', 'project_manager', 'specialist')
);

-- Projects policies
CREATE POLICY "Users can view projects they have access to"
ON public.projects FOR SELECT
TO authenticated
USING (public.can_view_project(auth.uid(), id));

CREATE POLICY "Admins can manage all projects"
ON public.projects FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Department heads can create projects"
ON public.projects FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'department_head')
  AND traffic_source = public.get_user_traffic_source(auth.uid())
);

CREATE POLICY "Project managers can create projects"
ON public.projects FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'project_manager'));

-- Project assignments policies
CREATE POLICY "Users can view assignments for projects they can view"
ON public.project_assignments FOR SELECT
TO authenticated
USING (public.can_view_project(auth.uid(), project_id));

CREATE POLICY "Admins can manage all assignments"
ON public.project_assignments FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Team leads can manage specialist assignments"
ON public.project_assignments FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'team_lead')
  AND public.can_view_project(auth.uid(), project_id)
  AND role = 'specialist'
);

CREATE POLICY "Team leads can delete specialist assignments"
ON public.project_assignments FOR DELETE
TO authenticated
USING (
  public.has_role(auth.uid(), 'team_lead')
  AND public.can_view_project(auth.uid(), project_id)
  AND role = 'specialist'
);

-- Trigger for profile creation on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
