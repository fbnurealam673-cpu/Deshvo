import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { signAdmin } from '@/lib/auth';

export async function POST(req) {
  const { email, password } = await req.json();
  const identifier = String(email || '').trim();
  const admin = await prisma.admin.findFirst({ where: { email: { equals: identifier, mode: 'insensitive' } } });
  if (!admin || !(await bcrypt.compare(String(password || ''), admin.password))) {
    return NextResponse.json({ error: 'Username/Email বা Password ভুল' }, { status: 401 });
  }
  const token = await signAdmin({ id: admin.id, email: admin.email });
  const res = NextResponse.json({ ok: true });
  res.cookies.set('admin_token', token, {
    httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7,
    secure: process.env.COOKIE_SECURE === 'true',
  });
  return res;
}
