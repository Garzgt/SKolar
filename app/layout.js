import { Poppins, Inter } from "next/font/google";
import Script from "next/script";
import { getSystemSettings } from "@/shared/services/systemSettingsService";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata = {
  title: "SKolar — SK Sta. Lucia Scholarship Program",
  description:
    "Apply for the SK Sta. Lucia scholarship online, track your application status, and receive stipend payouts through GCash or Maya.",
};

export default async function RootLayout({ children }) {
  const { themeColors } = await getSystemSettings();
  const { light, dark } = themeColors;

  // A Chairman-set brand color can't use the localStorage mechanism the
  // light/dark toggle below uses (it must be identical for every browser,
  // including a logged-out visitor) - this renders server-side, as part of
  // the prerendered shell, so there's no flash-of-old-color the way a
  // client-side swap would cause.
  const themeOverrideCss = `
    :root {
      --primary: ${light.primary};
      --primary-dark: ${light.primaryDark};
      --primary-light: ${light.primaryLight};
    }
    :root[data-theme="dark"] {
      --primary: ${dark.primary};
      --primary-dark: ${dark.primaryDark};
      --primary-light: ${dark.primaryLight};
    }
  `;

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${poppins.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <body>
        <style id="theme-colors" dangerouslySetInnerHTML={{ __html: themeOverrideCss }} />
        <Script id="theme-init" strategy="beforeInteractive">
          {`try{if(localStorage.getItem('skolar-theme')==='dark'){document.documentElement.setAttribute('data-theme','dark');}}catch(e){}`}
        </Script>
        {children}
      </body>
    </html>
  );
}
