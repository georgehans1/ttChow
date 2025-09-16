import { supabase } from './supabase';

export async function uploadImageFile(file: File, pathPrefix: string): Promise<string> {
  const fileExt = file.name.split('.').pop() || 'jpg';
  const path = `${pathPrefix}/${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;

  const bucket = process.env.NEXT_PUBLIC_SUPABASE_BUCKET || 'images';

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type,
  });
  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
} 