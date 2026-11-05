import "server-only";

// Supabase's REST API never exposes the auth schema directly (even to the
// service role), so looking a user up by email has to go through the Admin
// Auth API's listUsers instead of a normal table query. Shared by
// forgotPasswordService.js (look up an account to send a reset code) and
// kagawadAccountService.js (reject inviting an email that already has any
// account) rather than each keeping their own copy.
export async function findUserIdByEmail(adminClient, email) {
  // Paginated rather than a single perPage:1000 call, which would silently
  // stop finding real accounts once SKolar passes 1,000 registered users.
  // Capped at 20 pages (20,000 users) as a sane upper bound, not an
  // expected ceiling at barangay scale.
  for (let page = 1; page <= 20; page += 1) {
    const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) return null;
    const match = data.users.find((u) => u.email === email);
    if (match) return match.id;
    if (data.users.length < 1000) return null;
  }
  return null;
}
