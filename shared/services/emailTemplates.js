function codeEmailCard({ heading, bodyText, code, footerText }) {
  return `
    <div style="background-color: #F8FAFC; padding: 40px 16px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;">
      <div style="max-width: 440px; margin: 0 auto; background-color: #FFFFFF; border-radius: 16px; padding: 36px 32px; border: 1px solid #E2E8F0;">

        <div style="text-align: center; margin-bottom: 28px;">
          <span style="display: inline-block; background-color: #FACC15; color: #15296B; font-weight: 700; font-size: 22px; padding: 4px 10px; border-radius: 6px; line-height: 1;">SK</span><span style="font-weight: 700; font-size: 22px; color: #1E3A8A; line-height: 1;">olar</span>
        </div>

        <h2 style="color: #0F172A; font-size: 20px; text-align: center; margin: 0 0 10px;">${heading}</h2>

        <p style="color: #64748B; font-size: 14px; text-align: center; line-height: 1.6; margin: 0 0 28px;">
          ${bodyText}
        </p>

        <div style="background-color: #DBEAFE; border-radius: 12px; padding: 22px; text-align: center; margin-bottom: 20px;">
          <span style="font-size: 34px; font-weight: 700; letter-spacing: 8px; color: #1E3A8A;">${code}</span>
        </div>

        <p style="color: #94A3B8; font-size: 12px; text-align: center; line-height: 1.6; margin: 0 0 24px;">
          This code expires shortly, so enter it soon after you receive it.
        </p>

        <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 0 0 20px;" />

        <p style="color: #94A3B8; font-size: 12px; text-align: center; line-height: 1.6; margin: 0;">
          ${footerText}
          <br />SK Sta. Lucia, Masantol, Pampanga
        </p>

      </div>
    </div>
  `;
}

export function confirmSignupEmail({ code }) {
  return {
    subject: "Confirm your email address",
    html: codeEmailCard({
      heading: "Confirm your email address",
      bodyText:
        "Use the code below to verify your SKolar account and continue your SK Sta. Lucia scholarship application.",
      code,
      footerText: "Didn't request this? You can safely ignore this email.",
    }),
  };
}

export function resetPasswordEmail({ code }) {
  return {
    subject: "Reset your password",
    html: codeEmailCard({
      heading: "Reset your password",
      bodyText: "Use the code below to reset your SKolar account password.",
      code,
      footerText: "Didn't request this? You can safely ignore this email — your password won't change.",
    }),
  };
}

function messageEmailCard({ heading, bodyText, highlight, footerText }) {
  return `
    <div style="background-color: #F8FAFC; padding: 40px 16px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;">
      <div style="max-width: 440px; margin: 0 auto; background-color: #FFFFFF; border-radius: 16px; padding: 36px 32px; border: 1px solid #E2E8F0;">

        <div style="text-align: center; margin-bottom: 28px;">
          <span style="display: inline-block; background-color: #FACC15; color: #15296B; font-weight: 700; font-size: 22px; padding: 4px 10px; border-radius: 6px; line-height: 1;">SK</span><span style="font-weight: 700; font-size: 22px; color: #1E3A8A; line-height: 1;">olar</span>
        </div>

        <h2 style="color: #0F172A; font-size: 20px; text-align: center; margin: 0 0 10px;">${heading}</h2>

        <p style="color: #64748B; font-size: 14px; text-align: center; line-height: 1.6; margin: 0 0 28px;">
          ${bodyText}
        </p>

        ${
          highlight
            ? `<div style="background-color: #DCFCE7; border-radius: 12px; padding: 22px; text-align: center; margin-bottom: 20px;">
                <span style="font-size: 30px; font-weight: 700; color: #15803D;">${highlight}</span>
              </div>`
            : ""
        }

        <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 0 0 20px;" />

        <p style="color: #94A3B8; font-size: 12px; text-align: center; line-height: 1.6; margin: 0;">
          ${footerText}
          <br />SK Sta. Lucia, Masantol, Pampanga
        </p>

      </div>
    </div>
  `;
}

export function stipendDisbursedEmail({ firstName, amount }) {
  const peso = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(amount);

  return {
    subject: "Your SKolar stipend has been sent",
    html: messageEmailCard({
      heading: "Stipend Disbursed",
      bodyText: `Hi ${firstName || "there"}, your scholarship stipend has been sent to your e-wallet. It should reflect shortly.`,
      highlight: peso,
      footerText: "You can view your full payment history anytime in the SKolar Payments page.",
    }),
  };
}
