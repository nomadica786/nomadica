// app/api/customers/profile/route.ts
//
// The signed-in customer's own profile. Uses only the customer's Storefront token;
// the admin token is never used here.
import { cookies } from 'next/headers';
import { NextResponse, NextRequest } from 'next/server';
import { ShopifyStorefrontClient } from '@/lib/shopify/client';
import { devSamplesEnabled } from '@/lib/devMocks';

const DEV_PROFILE_COOKIE = 'mock_profile';

function storefront() {
  return new ShopifyStorefrontClient(
    process.env.SHOPIFY_APP_URL!,
    process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN!
  );
}

async function getCustomerToken() {
  const cookieStore = await cookies();
  return { cookieStore, token: cookieStore.get('customer_access_token')?.value };
}

export async function GET() {
  const { cookieStore, token } = await getCustomerToken();
  if (!token) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  if (devSamplesEnabled()) {
    try {
      const saved = cookieStore.get(DEV_PROFILE_COOKIE)?.value;
      if (saved) return NextResponse.json({ customer: JSON.parse(saved) });
    } catch {}
    const email = cookieStore.get('customer_email')?.value || 'dev@example.com';
    return NextResponse.json({ customer: { email, firstName: email.split('@')[0], lastName: 'Traveler', phone: '' } });
  }

  try {
    const data = await storefront().request(
      `query GetCustomerProfile($customerAccessToken: String!) {
        customer(customerAccessToken: $customerAccessToken) { email firstName lastName phone }
      }`,
      { customerAccessToken: token }
    );
    const customer = data?.customer;
    if (!customer) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    return NextResponse.json({
      customer: {
        email: customer.email,
        firstName: customer.firstName,
        lastName: customer.lastName,
        phone: customer.phone || '',
      },
    });
  } catch (error) {
    console.error('[profile] load failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Could not load profile' }, { status: 502 });
  }
}

export async function PUT(request: NextRequest) {
  const { cookieStore, token } = await getCustomerToken();
  if (!token) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const str = (v: unknown, max = 100) => (typeof v === 'string' ? v.trim().slice(0, max) : undefined);
  const update = {
    firstName: str(body.firstName),
    lastName: str(body.lastName),
    email: str(body.email, 254),
    phone: str(body.phone, 20) || undefined,
  };

  if (devSamplesEnabled()) {
    cookieStore.set(DEV_PROFILE_COOKIE, JSON.stringify(update), { path: '/', httpOnly: true, sameSite: 'lax' });
    return NextResponse.json({ customerUpdate: { customer: update, userErrors: [] } });
  }

  try {
    const data = await storefront().request(
      `mutation CustomerUpdate($customerAccessToken: String!, $customer: CustomerUpdateInput!) {
        customerUpdate(customerAccessToken: $customerAccessToken, customer: $customer) {
          customer { email firstName lastName phone }
          customerUserErrors { field message }
        }
      }`,
      { customerAccessToken: token, customer: update }
    );
    const result = data?.customerUpdate;
    const userErrors = result?.customerUserErrors || [];
    if (!result?.customer) {
      return NextResponse.json({ error: userErrors[0]?.message || 'Could not update profile', userErrors }, { status: 400 });
    }
    return NextResponse.json({ customerUpdate: { customer: result.customer, userErrors } });
  } catch (error) {
    console.error('[profile] update failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 502 });
  }
}
