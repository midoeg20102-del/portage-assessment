-- 1. إنشاء جدول المراكز (Centers)
CREATE TABLE IF NOT EXISTS public.centers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. تحديث جدول الصلاحيات (profiles) لإضافة المركز والأدوار الثلاثة
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS center_id UUID REFERENCES public.centers(id) ON DELETE SET NULL;

-- تحويل حسابك الحالي إلى مدير عام (super_admin)
UPDATE public.profiles SET role = 'super_admin' WHERE role = 'admin';

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check CHECK (role IN ('super_admin', 'center_admin', 'specialist'));

-- 3. ربط جدول الحالات (cases) بالمركز
ALTER TABLE public.cases
  ADD COLUMN IF NOT EXISTS center_id UUID REFERENCES public.centers(id) ON DELETE SET NULL;

-- 4. تحديث دالة إنشاء المستخدمين التلقائية لدعم المركز والدور
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_count INT;
  assigned_role TEXT;
  assigned_center UUID;
BEGIN
  SELECT COUNT(*) INTO user_count FROM public.profiles;
  
  assigned_role := COALESCE(
    NEW.raw_user_meta_data->>'role',
    CASE WHEN user_count = 0 THEN 'super_admin' ELSE 'specialist' END
  );
  
  IF (NEW.raw_user_meta_data->>'center_id') IS NOT NULL AND (NEW.raw_user_meta_data->>'center_id') <> '' THEN
    assigned_center := (NEW.raw_user_meta_data->>'center_id')::UUID;
  ELSE
    assigned_center := NULL;
  END IF;

  INSERT INTO public.profiles (id, full_name, email, role, center_id, is_active)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    assigned_role,
    assigned_center,
    true
  )
  ON CONFLICT (id) DO UPDATE SET
    role = EXCLUDED.role,
    center_id = EXCLUDED.center_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. دوال التحقق من الصلاحيات الهرمية
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() AND is_active = true;
$$ LANGUAGE sql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.get_my_center_id()
RETURNS UUID AS $$
  SELECT center_id FROM public.profiles WHERE id = auth.uid() AND is_active = true;
$$ LANGUAGE sql SECURITY DEFINER;

-- 6. تفعيل الحماية وعزل البيانات التام بين المراكز (RLS)
ALTER TABLE public.centers ENABLE ROW LEVEL SECURITY;

-- سياسات جدول المراكز (centers)
DROP POLICY IF EXISTS "View centers" ON public.centers;
CREATE POLICY "View centers"
  ON public.centers FOR SELECT TO authenticated
  USING (public.get_my_role() = 'super_admin' OR id = public.get_my_center_id());

DROP POLICY IF EXISTS "Super admin manages centers" ON public.centers;
CREATE POLICY "Super admin manages centers"
  ON public.centers FOR ALL TO authenticated
  USING (public.get_my_role() = 'super_admin')
  WITH CHECK (public.get_my_role() = 'super_admin');

-- سياسات جدول المستخدمين (profiles)
DROP POLICY IF EXISTS "Users view own profile or admin views all" ON public.profiles;
DROP POLICY IF EXISTS "Hierarchical view profiles" ON public.profiles;
CREATE POLICY "Hierarchical view profiles"
  ON public.profiles FOR SELECT TO authenticated
  USING (
    id = auth.uid()
    OR public.get_my_role() = 'super_admin'
    OR (public.get_my_role() = 'center_admin' AND center_id = public.get_my_center_id())
  );

DROP POLICY IF EXISTS "Admin can update profiles" ON public.profiles;
DROP POLICY IF EXISTS "Hierarchical update profiles" ON public.profiles;
CREATE POLICY "Hierarchical update profiles"
  ON public.profiles FOR UPDATE TO authenticated
  USING (
    public.get_my_role() = 'super_admin'
    OR (public.get_my_role() = 'center_admin' AND center_id = public.get_my_center_id() AND role = 'specialist')
  );

-- سياسات جدول الحالات (cases)
DROP POLICY IF EXISTS "Users manage own cases or admin views all" ON public.cases;
DROP POLICY IF EXISTS "Hierarchical select cases" ON public.cases;
CREATE POLICY "Hierarchical select cases"
  ON public.cases FOR SELECT TO authenticated
  USING (
    public.get_my_role() = 'super_admin'
    OR (public.get_my_role() = 'center_admin' AND center_id = public.get_my_center_id())
    OR (user_id = auth.uid())
  );

DROP POLICY IF EXISTS "Users insert own cases" ON public.cases;
DROP POLICY IF EXISTS "Hierarchical insert cases" ON public.cases;
CREATE POLICY "Hierarchical insert cases"
  ON public.cases FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND (public.get_my_role() = 'super_admin' OR center_id IS NOT DISTINCT FROM public.get_my_center_id())
  );

DROP POLICY IF EXISTS "Users update own cases or admin updates all" ON public.cases;
DROP POLICY IF EXISTS "Hierarchical update cases" ON public.cases;
CREATE POLICY "Hierarchical update cases"
  ON public.cases FOR UPDATE TO authenticated
  USING (
    public.get_my_role() = 'super_admin'
    OR (public.get_my_role() = 'center_admin' AND center_id = public.get_my_center_id())
    OR (user_id = auth.uid())
  );

DROP POLICY IF EXISTS "Users delete own cases or admin deletes all" ON public.cases;
DROP POLICY IF EXISTS "Hierarchical delete cases" ON public.cases;
CREATE POLICY "Hierarchical delete cases"
  ON public.cases FOR DELETE TO authenticated
  USING (
    public.get_my_role() = 'super_admin'
    OR (public.get_my_role() = 'center_admin' AND center_id = public.get_my_center_id())
    OR (user_id = auth.uid())
  );

-- منح صلاحيات الوصول للـ API
GRANT ALL ON public.centers TO anon, authenticated;
GRANT ALL ON public.profiles TO anon, authenticated;
GRANT ALL ON public.cases TO anon, authenticated;