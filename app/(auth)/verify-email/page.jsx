import VerifyNotice from "./components/VerifyNotice";

export const metadata = {
  title: "Verify your email — SKolar",
};

// Reads the email from the query string at request time, so this route
// can't be served from a static shell.
export const instant = false;

export default async function VerifyEmailPage({ searchParams }) {
  const params = await searchParams;
  const email = typeof params.email === "string" ? params.email : "";
  const emailFailed = params.emailFailed === "1";

  return <VerifyNotice email={email} initialEmailFailed={emailFailed} />;
}
