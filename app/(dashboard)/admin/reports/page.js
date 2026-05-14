'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminReportsPage() {
  const router = useRouter();
  useEffect(() => { router.replace('/admin/jobs?reported=true'); }, []);
  return null;
}
